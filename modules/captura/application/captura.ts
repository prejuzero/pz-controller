import { ErroIntegracao, Oab } from '@pz/integracoes';
import { Conflito, err, gerarUuidV7, LocalDate, NaoEncontrado, ok } from '@pz/kernel';
import { z } from 'zod';

import {
  buscaAgoraLiberadaEm,
  chaveDaCaptura,
  janelaDaCaptura,
  proximaTentativa,
  TIPOS_DE_ALVO,
  valorDaOab,
  valorDoNome,
  valorDoProcesso,
} from '../domain/alvo.js';
import { alvoPrecisaDeAlerta, aposFalhaDaFonte, aposSucessoDaFonte } from '../domain/fonte.js';

import type { JanelaDaCaptura, TipoDeAlvo } from '../domain/alvo.js';
import type {
  AgendaDaCaptura,
  AlertasDaCaptura,
  AlvoDevido,
  AlvoParaEntrega,
  ExecucaoDaCaptura,
  FiltroDasExecucoes,
  LeituraDoPainel,
  RegistroDeExecucoes,
  LeituraDoStatus,
  RepositorioDaBuscaAgora,
  RepositorioDaCaptura,
  RepositorioDeAssinaturas,
  SituacaoPublicaDaFonte,
} from './portas.js';
import type { OrigemDaAuditoria, TrilhaDeAuditoria } from '@pz/auditoria';
import type { FontePublicacoes, PublicacaoCapturada } from '@pz/integracoes';
import type {
  Clock,
  EventoDominio,
  Instant,
  Outbox,
  Result,
  UnidadeDeTrabalho,
  Uuid,
} from '@pz/kernel';

/** Fuso do "hoje" da captura: o dia de disponibilização no DJEN é o de Brasília. */
const FUSO = 'America/Sao_Paulo';

const EventoDeOab = z.object({
  tenantId: z.uuid(),
  payload: z.object({ oabId: z.uuid(), numero: z.string(), uf: z.string() }),
});
const EventoDeNome = z.object({
  tenantId: z.uuid(),
  payload: z.object({ nomeId: z.uuid(), nome: z.string() }),
});
const EventoDeProcesso = z.object({
  tenantId: z.uuid(),
  payload: z.object({ processoId: z.uuid(), numeroCnj: z.string() }),
});

/**
 * Mantém alvos e assinaturas a partir do cadastro (HU17): consumidores de OabAdicionada,
 * OabRemovida, ProcessoMonitorado e dos nomes monitorados (HU42), na transação do evento
 * (entrega única por consumidor). A mesma OAB em N escritórios vira um alvo com N assinantes. Payload inválido lança (vai à DLQ).
 */
export class ManterAssinaturas<Transacao> {
  constructor(
    private readonly assinaturas: RepositorioDeAssinaturas<Transacao>,
    private readonly relogio: Clock,
  ) {}

  async oabAdicionada(transacao: Transacao, evento: unknown): Promise<void> {
    const { tenantId, payload } = EventoDeOab.parse(evento);
    await this.#assinar(
      transacao,
      'oab',
      valorDaOab(payload.numero, payload.uf),
      tenantId,
      payload.oabId,
    );
  }

  async oabRemovida(transacao: Transacao, evento: unknown): Promise<void> {
    const { tenantId, payload } = EventoDeOab.parse(evento);
    await this.assinaturas.desassinar(
      transacao,
      'oab',
      valorDaOab(payload.numero, payload.uf),
      tenantId as Uuid,
      payload.oabId as Uuid,
    );
  }

  async processoMonitorado(transacao: Transacao, evento: unknown): Promise<void> {
    const { tenantId, payload } = EventoDeProcesso.parse(evento);
    await this.#assinar(
      transacao,
      'processo',
      valorDoProcesso(payload.numeroCnj),
      tenantId,
      payload.processoId,
    );
  }

  /** Nome do escritório monitorado (HU42): o mesmo nome em N escritórios é um alvo só. */
  async nomeAdicionado(transacao: Transacao, evento: unknown): Promise<void> {
    const { tenantId, payload } = EventoDeNome.parse(evento);
    await this.#assinar(transacao, 'nome', valorDoNome(payload.nome), tenantId, payload.nomeId);
  }

  async nomeRemovido(transacao: Transacao, evento: unknown): Promise<void> {
    const { tenantId, payload } = EventoDeNome.parse(evento);
    await this.assinaturas.desassinar(
      transacao,
      'nome',
      valorDoNome(payload.nome),
      tenantId as Uuid,
      payload.nomeId as Uuid,
    );
  }

  async #assinar(
    transacao: Transacao,
    tipo: TipoDeAlvo,
    valor: string,
    tenantId: string,
    referencia: string,
  ): Promise<void> {
    const alvoId = await this.assinaturas.obterOuCriarAlvo(
      transacao,
      tipo,
      valor,
      gerarUuidV7(this.relogio),
    );
    await this.assinaturas.assinar(transacao, alvoId, tenantId as Uuid, referencia as Uuid);
  }
}

/** Uma execução a enfileirar: alvo, janela, rodada e chave de idempotência. */
export interface CapturaPlanejada {
  readonly alvoId: Uuid;
  readonly tipo: TipoDeAlvo;
  readonly valor: string;
  readonly inicio: string;
  readonly fim: string;
  /** Rodada que originou a execução (agendada ou pedido manual): entra na chave. */
  readonly rodada: string;
  readonly chave: string;
}

/** Plano de um alvo na rodada: a janela desde a última captura até hoje. */
function planoDoAlvo(
  alvo: AlvoDevido,
  hoje: LocalDate,
  diasIniciais: number,
  rodada: string,
): CapturaPlanejada {
  const janela = janelaDaCaptura(alvo.ultimaJanelaFim, hoje, diasIniciais);
  return {
    alvoId: alvo.id,
    tipo: alvo.tipo,
    valor: alvo.valor,
    inicio: janela.inicio.paraIso(),
    fim: janela.fim.paraIso(),
    rodada,
    chave: chaveDaCaptura(alvo.id, janela, rodada),
  };
}

export interface OpcoesDaCaptura {
  /** Dias para trás na primeira captura de um alvo novo. */
  readonly diasIniciais: number;
  /** Fonte cuja saúde decide a sonda (HU19). */
  readonly fonte: string;
}

/**
 * Planejamento (HU17): os alvos ativos com assinante e fora do recuo de falhas, cada um com a
 * janela desde a última captura. Quem enfileira (com jitter) é o job; aqui só a decisão.
 *
 * Sonda (HU19): com a fonte degradada, todos os alvos podem estar em recuo e ninguém perceberia a
 * volta da fonte até o recuo vencer (até 6 h). Cada rodada inclui então o alvo em recuo mais
 * antigo; o primeiro sucesso restabelece a fonte e antecipa os demais.
 */
export class PlanejarCaptura<Transacao> {
  constructor(
    private readonly unidade: UnidadeDeTrabalho<Transacao>,
    private readonly captura: RepositorioDaCaptura<Transacao>,
    private readonly relogio: Clock,
    private readonly opcoes: OpcoesDaCaptura,
  ) {}

  /** `rodada`: identificador estável da execução agendada (a retentativa repete o mesmo). */
  async executar(rodada: string): Promise<CapturaPlanejada[]> {
    const agora = this.relogio.agora();
    const hoje = LocalDate.doInstante(agora, FUSO);
    const devidos = await this.unidade.executar(async (tx) => {
      const lista = await this.captura.devidos(tx, agora);
      const fonte = await this.captura.estadoDaFonte(tx, this.opcoes.fonte);
      if (fonte.situacao !== 'degradada') return lista;
      const sonda = await this.captura.sonda(tx);
      return sonda === undefined || lista.some((a) => a.id === sonda.id)
        ? lista
        : [...lista, sonda];
    });
    return devidos.map((alvo) => planoDoAlvo(alvo, hoje, this.opcoes.diasIniciais, rodada));
  }
}

const PedidoDaBusca = z.object({ oabId: z.uuid() }).strict();

/** Autor do pedido no tenant da sessão: vem do contexto da requisição, nunca do corpo. */
export interface AutorDaBusca {
  readonly tenantId: Uuid;
  readonly usuarioId: Uuid;
  readonly canal: OrigemDaAuditoria['canal'];
}

/**
 * "Buscar agora" de uma OAB do escritório: o pedido vira BuscaAgoraSolicitada (outbox) e o worker
 * enfileira a captura do alvo. Um pedido por alvo a cada 5 minutos, valendo para todos os
 * escritórios da OAB: a consulta à fonte é uma só e entrega a todos os assinantes.
 */
export class SolicitarBuscaAgora<Transacao> {
  constructor(
    private readonly unidade: UnidadeDeTrabalho<Transacao>,
    private readonly busca: RepositorioDaBuscaAgora<Transacao>,
    private readonly trilha: TrilhaDeAuditoria<Transacao>,
    private readonly outbox: Outbox<Transacao>,
    private readonly relogio: Clock,
  ) {}

  async executar(
    autor: AutorDaBusca,
    entrada: unknown,
  ): Promise<Result<{ solicitadaEm: Instant }, NaoEncontrado | Conflito>> {
    const pedido = PedidoDaBusca.safeParse(entrada);
    if (!pedido.success) return err(this.#naoMonitorada());
    const oabId = pedido.data.oabId as Uuid;
    return this.unidade.executar(async (tx) => {
      const alvo = await this.busca.travarAlvoDaOab(tx, oabId);
      if (alvo === undefined) return err(this.#naoMonitorada());
      const agora = this.relogio.agora();
      const liberadaEm = buscaAgoraLiberadaEm(alvo.ultimoPedido);
      if (liberadaEm?.ehDepoisDe(agora) === true) {
        return err(
          new Conflito(
            'busca-recente',
            'Esta OAB acabou de ser buscada. Tente de novo em alguns minutos.',
          ),
        );
      }
      await this.busca.registrarPedido(tx, alvo.alvoId, agora);
      await this.trilha.registrar(
        tx,
        {
          tipo: 'captura.busca-solicitada',
          entidade: 'alvo_monitoramento',
          entidadeId: alvo.alvoId,
          depois: { oabId, oab: alvo.oab, solicitadaEm: agora.paraIso() },
        },
        { canal: autor.canal, usuarioId: autor.usuarioId },
      );
      await this.outbox.gravar(tx, [
        {
          id: gerarUuidV7(this.relogio),
          tipo: 'BuscaAgoraSolicitada',
          versao: 1,
          tenantId: autor.tenantId,
          agregadoId: alvo.alvoId,
          ocorridoEm: agora,
          payload: { alvoId: alvo.alvoId, oabId },
        },
      ]);
      return ok({ solicitadaEm: agora });
    });
  }

  #naoMonitorada() {
    return new NaoEncontrado('oab-nao-monitorada', 'OAB não monitorada por este escritório.');
  }
}

const EventoDaBusca = z.object({
  id: z.uuid(),
  payload: z.object({ alvoId: z.uuid() }),
});

/**
 * Plano da busca pedida (consumidor de BuscaAgoraSolicitada): a janela desde a última captura do
 * alvo, com o id do evento como rodada (repetir o evento repete a chave). Alvo desativado depois
 * do pedido: nada a buscar.
 */
export class PlanejarBuscaAgora<Transacao> {
  constructor(
    private readonly captura: RepositorioDaCaptura<Transacao>,
    private readonly relogio: Clock,
    private readonly opcoes: Pick<OpcoesDaCaptura, 'diasIniciais'>,
  ) {}

  async aoSolicitar(transacao: Transacao, evento: unknown): Promise<CapturaPlanejada | undefined> {
    const { id, payload } = EventoDaBusca.parse(evento);
    const alvo = await this.captura.alvoPorId(transacao, payload.alvoId as Uuid);
    if (alvo === undefined) return undefined;
    const hoje = LocalDate.doInstante(this.relogio.agora(), FUSO);
    return planoDoAlvo(alvo, hoje, this.opcoes.diasIniciais, `agora-${id}`);
  }
}

/** Grava a próxima rodada agendada da captura, para o escritório ver quando a busca roda. */
export class RegistrarProximaRodada<Transacao> {
  constructor(
    private readonly unidade: UnidadeDeTrabalho<Transacao>,
    private readonly captura: RepositorioDaCaptura<Transacao>,
    private readonly idDaFonte: string,
  ) {}

  executar(quando: Instant | null): Promise<void> {
    return this.unidade.executar((tx) =>
      this.captura.gravarProximaRodada(tx, this.idDaFonte, quando),
    );
  }
}

const Data = z.string().transform((texto, contexto) => {
  const data = LocalDate.analisar(texto);
  if (data.ok) return data.valor;
  contexto.addIssue({ code: 'custom', message: 'Data inválida (AAAA-MM-DD).' });
  return z.NEVER;
});
/**
 * Publicações por evento CapturaConcluida (PZ-309): a ingestão grava um evento por transação, e a
 * primeira captura de uma OAB movimentada (centenas de publicações e processos novos) passava do
 * limite da transação (5 s) com a fila em paralelo. Em lotes de 50, cada transação fica curta; a
 * ingestão é idempotente, então a ordem e a repetição dos lotes não importam.
 */
export const PUBLICACOES_POR_EVENTO = 50;

export const EntradaDaCaptura = z
  .object({
    alvoId: z.uuid(),
    tipo: z.enum(TIPOS_DE_ALVO),
    valor: z.string().min(1),
    inicio: Data,
    fim: Data,
    rodada: z.string().min(1).max(100).optional(),
  })
  // A `chave` do plano vem junto no job e é recalculada aqui: não precisa ser aceita.
  .strip();

export type ResultadoDaCaptura =
  | { readonly situacao: 'entregue'; readonly publicacoes: number; readonly tenants: number }
  | { readonly situacao: 'ja-entregue' | 'alvo-inexistente' };

/** "1000004062026826010" → "1000004-06.2026.8.26.0100" (formato da porta). */
function formatarCnj(digitos: string): string {
  return `${digitos.slice(0, 7)}-${digitos.slice(7, 9)}.${digitos.slice(9, 13)}.${digitos.slice(13, 14)}.${digitos.slice(14, 16)}.${digitos.slice(16)}`;
}

/** Falha que indica a fonte fora do ar (não cota nem resposta inválida de um alvo). */
const indicaDegradacao = (erro: unknown): boolean =>
  erro instanceof ErroIntegracao && erro.indicaDegradacao;

/**
 * Executa a captura de um alvo (HU17): uma consulta à fonte, qualquer que seja o número de
 * assinantes. A entrega roda numa transação do papel sistema (o alvo é global): trava o alvo,
 * grava um CapturaConcluida por tenant assinante e o checkpoint juntos. A mesma chave não entrega
 * duas vezes. Falha da fonte registra o recuo e relança: o job tenta de novo e vai à DLQ.
 *
 * Saúde da fonte (HU19): falhas seguidas que indicam indisponibilidade degradam a fonte (alerta
 * à equipe e FonteDegradada aos escritórios afetados); o primeiro sucesso a restabelece, antecipa
 * todos os alvos em recuo (recaptura desde o último sucesso) e emite FonteRestabelecida.
 */
export class ExecutarCaptura<Transacao> {
  constructor(
    private readonly unidade: UnidadeDeTrabalho<Transacao>,
    private readonly captura: RepositorioDaCaptura<Transacao>,
    private readonly fonte: FontePublicacoes,
    private readonly outbox: Outbox<Transacao>,
    private readonly relogio: Clock,
    private readonly idDaFonte: string,
    private readonly alertas: AlertasDaCaptura,
    private readonly execucoes: RegistroDeExecucoes<Transacao>,
  ) {}

  async executar(entrada: unknown): Promise<ResultadoDaCaptura> {
    const { alvoId, tipo, valor, inicio, fim, rodada } = EntradaDaCaptura.parse(entrada);
    const janela: JanelaDaCaptura = { inicio, fim };
    const iniciadaEm = this.relogio.agora();
    // Para o painel (PZ-373): cada consulta à fonte vira um registro, com o resultado.
    const execucao = (
      situacao: ExecucaoDaCaptura['situacao'],
      extra: Partial<Pick<ExecucaoDaCaptura, 'publicacoes' | 'tenants' | 'erro'>> = {},
    ): ExecucaoDaCaptura => ({
      id: gerarUuidV7(this.relogio),
      alvoId: alvoId as Uuid,
      tipo,
      valor,
      origem: rodada?.startsWith('agora-') === true ? 'buscar-agora' : 'agendada',
      rodada: rodada ?? null,
      janela,
      iniciadaEm,
      concluidaEm: this.relogio.agora(),
      situacao,
      publicacoes: extra.publicacoes ?? null,
      tenants: extra.tenants ?? null,
      erro: extra.erro ?? null,
    });
    let publicacoes: PublicacaoCapturada[];
    try {
      publicacoes = await this.#buscar(tipo, valor, janela);
    } catch (erro) {
      const mensagem = erro instanceof Error ? erro.message : String(erro);
      await this.#registrarFalha(alvoId as Uuid, indicaDegradacao(erro), (tx) =>
        this.execucoes.registrar(tx, execucao('falha', { erro: mensagem.slice(0, 500) })),
      );
      throw erro;
    }
    const chave = chaveDaCaptura(alvoId, janela, rodada);
    const { resultado, antecipados } = await this.unidade.executar(async (tx) => {
      const antecipados = await this.#registrarSucessoDaFonte(tx);
      const alvo = await this.captura.travar(tx, alvoId as Uuid);
      if (alvo === undefined) {
        await this.execucoes.registrar(tx, execucao('alvo-inexistente'));
        return { resultado: { situacao: 'alvo-inexistente' as const }, antecipados };
      }
      if (alvo.ultimaChave === chave) {
        await this.execucoes.registrar(
          tx,
          execucao('ja-entregue', { publicacoes: publicacoes.length }),
        );
        return { resultado: { situacao: 'ja-entregue' as const }, antecipados };
      }
      await this.outbox.gravar(tx, this.#eventos(alvo, janela, publicacoes));
      await this.captura.registrarSucesso(tx, alvo.id, this.relogio.agora(), janela, chave);
      const entregue: ResultadoDaCaptura = {
        situacao: 'entregue',
        publicacoes: publicacoes.length,
        tenants: alvo.assinantes.length,
      };
      await this.execucoes.registrar(
        tx,
        execucao('entregue', { publicacoes: entregue.publicacoes, tenants: entregue.tenants }),
      );
      return { resultado: entregue, antecipados };
    });
    // Depois do commit: o alerta só sai se a mudança foi gravada.
    if (antecipados !== undefined) this.alertas.fonteRestabelecida(this.idDaFonte, antecipados);
    return resultado;
  }

  /** Zera as falhas da fonte e, se ela estava degradada, restabelece e antecipa os alvos. */
  async #registrarSucessoDaFonte(tx: Transacao): Promise<number | undefined> {
    // Leitura sem trava primeiro: no caso comum (fonte saudável) nenhuma captura espera outra.
    const lido = await this.captura.estadoDaFonte(tx, this.idDaFonte);
    if (lido.situacao === 'operacional' && lido.falhasConsecutivas === 0) return undefined;
    const atual = await this.captura.travarFonte(tx, this.idDaFonte);
    const { estado, transicao } = aposSucessoDaFonte(atual);
    const agora = this.relogio.agora();
    if (transicao !== 'restabeleceu') {
      await this.captura.gravarFonte(tx, this.idDaFonte, estado);
      return undefined;
    }
    await this.captura.gravarFonte(tx, this.idDaFonte, estado, agora);
    const antecipados = await this.captura.anteciparAlvos(tx, agora);
    await this.outbox.gravar(tx, await this.#avisos(tx, 'FonteRestabelecida', { antecipados }));
    return antecipados;
  }

  /** Um evento por escritório afetado: quem assina algum alvo depende da fonte. */
  async #avisos(tx: Transacao, tipo: string, extra: object): Promise<EventoDominio[]> {
    const ocorridoEm = this.relogio.agora();
    const tenants = await this.captura.tenantsAssinantes(tx);
    return tenants.map((tenantId) => ({
      id: gerarUuidV7(this.relogio),
      tipo,
      versao: 1,
      tenantId,
      agregadoId: tenantId,
      ocorridoEm,
      payload: { fonte: this.idDaFonte, ...extra },
    }));
  }

  #buscar(tipo: TipoDeAlvo, valor: string, janela: JanelaDaCaptura) {
    if (tipo === 'processo') return this.fonte.buscarPorProcesso(formatarCnj(valor), janela);
    if (tipo === 'nome') return this.fonte.buscarPorNome(valor, janela);
    const [numero = '', uf = ''] = valor.split('/');
    return this.fonte.buscarPorOab(Oab.parse({ numero, uf }), janela);
  }

  async #registrarFalha(
    alvoId: Uuid,
    daFonte: boolean,
    registrarExecucao: (tx: Transacao) => Promise<void>,
  ): Promise<void> {
    const agora = this.relogio.agora();
    const { falhasDoAlvo, fonte } = await this.unidade.executar(async (tx) => {
      await registrarExecucao(tx);
      const fonte = daFonte ? await this.#registrarFalhaDaFonte(tx) : undefined;
      const alvo = await this.captura.travar(tx, alvoId);
      if (alvo === undefined) return { falhasDoAlvo: 0, fonte };
      const falhas = alvo.falhasConsecutivas + 1;
      await this.captura.registrarFalha(tx, alvoId, falhas, proximaTentativa(agora, falhas));
      return { falhasDoAlvo: falhas, fonte };
    });
    if (fonte !== undefined) this.alertas.fonteDegradada(this.idDaFonte, fonte);
    if (alvoPrecisaDeAlerta(falhasDoAlvo)) this.alertas.alvoFalhando(alvoId, falhasDoAlvo);
  }

  /** Conta a falha da fonte; devolve as falhas quando ela acabou de degradar. */
  async #registrarFalhaDaFonte(tx: Transacao): Promise<number | undefined> {
    const { estado, transicao } = aposFalhaDaFonte(
      await this.captura.travarFonte(tx, this.idDaFonte),
    );
    if (transicao !== 'degradou') {
      await this.captura.gravarFonte(tx, this.idDaFonte, estado);
      return undefined;
    }
    await this.captura.gravarFonte(tx, this.idDaFonte, estado, this.relogio.agora());
    await this.outbox.gravar(tx, await this.#avisos(tx, 'FonteDegradada', {}));
    return estado.falhasConsecutivas;
  }

  #eventos(
    alvo: AlvoParaEntrega,
    janela: JanelaDaCaptura,
    publicacoes: readonly PublicacaoCapturada[],
  ): EventoDominio[] {
    const ocorridoEm = this.relogio.agora();
    const serializadas = publicacoes.map((p) => ({
      idExterno: p.idExterno,
      hashConteudo: p.hashConteudo,
      dataDisponibilizacao: p.dataDisponibilizacao.paraIso(),
      teor: p.teor,
      ...(p.numeroCnj === undefined ? {} : { numeroCnj: p.numeroCnj }),
      destinatarios: p.destinatarios.map(({ oab }) => ({ numero: oab.numero, uf: oab.uf })),
      urlFonte: p.urlFonte,
      metadados: p.metadados,
    }));
    // Sem publicações, um evento só (a ingestão registra o checkpoint do mesmo jeito).
    const lotes: (typeof serializadas)[] = [];
    for (let i = 0; i < Math.max(serializadas.length, 1); i += PUBLICACOES_POR_EVENTO)
      lotes.push(serializadas.slice(i, i + PUBLICACOES_POR_EVENTO));
    return alvo.assinantes.flatMap(({ tenantId, referencias }) =>
      lotes.map((lote) => ({
        id: gerarUuidV7(this.relogio),
        tipo: 'CapturaConcluida',
        versao: 1,
        tenantId,
        agregadoId: alvo.id,
        ocorridoEm,
        payload: {
          alvoId: alvo.id,
          tipo: alvo.tipo,
          valor: alvo.valor,
          referencias: [...referencias],
          janela: { inicio: janela.inicio.paraIso(), fim: janela.fim.paraIso() },
          fonte: this.idDaFonte,
          publicacoes: lote,
        },
      })),
    );
  }
}

/** Status de uma OAB para o escritório: com quando o próximo "buscar agora" é aceito. */
export interface StatusDaOabNoEscritorio {
  readonly oabId: Uuid;
  readonly oab: string;
  readonly ultimoSucesso: Instant | null;
  readonly proximaExecucao: Instant | null;
  readonly falhasConsecutivas: number;
  /** Fim do intervalo mínimo entre pedidos; null quando já pode buscar. */
  readonly buscaAgoraLiberadaEm: Instant | null;
}

export interface StatusDaCaptura {
  readonly fonte: SituacaoPublicaDaFonte;
  readonly oabs: readonly StatusDaOabNoEscritorio[];
}

/** Status da captura do escritório (HU19): por OAB e a situação da fonte. Só leitura. */
export class ConsultarStatusDaCaptura<Transacao> {
  constructor(
    private readonly unidade: UnidadeDeTrabalho<Transacao>,
    private readonly leitura: LeituraDoStatus<Transacao>,
    private readonly idDaFonte: string,
    private readonly relogio: Clock,
  ) {}

  executar(): Promise<StatusDaCaptura> {
    const agora = this.relogio.agora();
    return this.unidade.executar(async (tx) => ({
      fonte: await this.leitura.fonte(tx, this.idDaFonte),
      oabs: (await this.leitura.oabs(tx)).map(({ ultimoPedido, ...oab }) => {
        const liberadaEm = buscaAgoraLiberadaEm(ultimoPedido ?? undefined);
        return {
          ...oab,
          buscaAgoraLiberadaEm: liberadaEm?.ehDepoisDe(agora) === true ? liberadaEm : null,
        };
      }),
    }));
  }
}

export const LIMITE_DO_PAINEL = 50;

const FiltroDoPainel = z
  .object({
    situacao: z.enum(['entregue', 'ja-entregue', 'alvo-inexistente', 'falha']).optional(),
    origem: z.enum(['agendada', 'buscar-agora']).optional(),
    valor: z.string().trim().min(1).max(150).optional(),
    cursor: z.uuid().optional(),
    limite: z.coerce.number().int().min(1).max(200).default(LIMITE_DO_PAINEL),
  })
  .strip();

export interface PaginaDeExecucoes {
  readonly itens: readonly ExecucaoDaCaptura[];
  readonly proximoCursor: Uuid | null;
}

/**
 * Painel da PrejuZero (PZ-373): toda execução da captura e o agendamento, para a administração da
 * plataforma (a permissão é exigida na API). Só leitura.
 */
export class ConsultarPainelDaCaptura<Transacao> {
  constructor(
    private readonly unidade: UnidadeDeTrabalho<Transacao>,
    private readonly leitura: LeituraDoPainel<Transacao>,
    private readonly idDaFonte: string,
    private readonly relogio: Clock,
  ) {}

  async execucoes(consulta: unknown): Promise<PaginaDeExecucoes | undefined> {
    const f = FiltroDoPainel.safeParse(consulta);
    if (!f.success) return undefined;
    const filtro: FiltroDasExecucoes = {
      limite: f.data.limite + 1,
      ...(f.data.situacao === undefined ? {} : { situacao: f.data.situacao }),
      ...(f.data.origem === undefined ? {} : { origem: f.data.origem }),
      ...(f.data.valor === undefined ? {} : { valor: f.data.valor }),
      ...(f.data.cursor === undefined ? {} : { depoisDe: f.data.cursor as Uuid }),
    };
    const lidas = await this.unidade.executar((tx) => this.leitura.execucoes(tx, filtro));
    const itens = lidas.slice(0, f.data.limite);
    const haMais = lidas.length > f.data.limite;
    return { itens, proximoCursor: haMais ? (itens.at(-1)?.id ?? null) : null };
  }

  agenda(): Promise<AgendaDaCaptura> {
    const desde = this.relogio.agora().maisMs(-24 * 3_600_000);
    return this.unidade.executar((tx) => this.leitura.agenda(tx, this.idDaFonte, desde));
  }
}
