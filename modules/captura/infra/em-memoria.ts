import type {
  AlvoDaBusca,
  AlvoDevido,
  AlvoParaEntrega,
  ExecucaoDaCaptura,
  RegistroDeExecucoes,
  RepositorioDaBuscaAgora,
  RepositorioDaCaptura,
  RepositorioDeAssinaturas,
} from '../application/portas.js';
import type { JanelaDaCaptura, TipoDeAlvo } from '../domain/alvo.js';
import type { EstadoDaFonte } from '../domain/fonte.js';
import type { Instant, LocalDate, TransacaoEmMemoria, Uuid } from '@pz/kernel';

interface Alvo {
  id: Uuid;
  tipo: TipoDeAlvo;
  valor: string;
  ativo: boolean;
  ultimaJanelaFim?: LocalDate;
  ultimaChave?: string;
  ultimoSucesso?: Instant;
  proximaExecucao?: Instant;
  falhasConsecutivas: number;
  buscaSolicitadaEm?: Instant;
}

/** Alvos e assinaturas em memória, com a semântica do Postgres. Só para testes. */
export class CapturaEmMemoria
  implements
    RepositorioDeAssinaturas<TransacaoEmMemoria>,
    RepositorioDaCaptura<TransacaoEmMemoria>,
    RepositorioDaBuscaAgora<TransacaoEmMemoria>,
    RegistroDeExecucoes<TransacaoEmMemoria>
{
  readonly execucoes: ExecucaoDaCaptura[] = [];

  registrar(_tx: TransacaoEmMemoria, execucao: ExecucaoDaCaptura) {
    this.execucoes.push(execucao);
    return Promise.resolve();
  }

  readonly alvos = new Map<string, Alvo>();
  readonly assinaturas: { alvoId: Uuid; tenantId: Uuid; referencia: Uuid }[] = [];
  readonly fontes = new Map<string, EstadoDaFonte & { desde?: Instant }>();
  readonly proximasRodadas = new Map<string, Instant | null>();

  alvo(tipo: TipoDeAlvo, valor: string): Alvo | undefined {
    return [...this.alvos.values()].find((a) => a.tipo === tipo && a.valor === valor);
  }

  obterOuCriarAlvo(_tx: TransacaoEmMemoria, tipo: TipoDeAlvo, valor: string, idNovo: Uuid) {
    const existente = this.alvo(tipo, valor);
    if (existente !== undefined) return Promise.resolve(existente.id);
    this.alvos.set(idNovo, { id: idNovo, tipo, valor, ativo: true, falhasConsecutivas: 0 });
    return Promise.resolve(idNovo);
  }

  assinar(_tx: TransacaoEmMemoria, alvoId: Uuid, tenantId: Uuid, referencia: Uuid) {
    const igual = (a: { alvoId: Uuid; tenantId: Uuid; referencia: Uuid }) =>
      a.alvoId === alvoId && a.tenantId === tenantId && a.referencia === referencia;
    if (!this.assinaturas.some(igual)) this.assinaturas.push({ alvoId, tenantId, referencia });
    return Promise.resolve();
  }

  desassinar(
    _tx: TransacaoEmMemoria,
    tipo: TipoDeAlvo,
    valor: string,
    tenantId: Uuid,
    referencia: Uuid,
  ) {
    const alvo = this.alvo(tipo, valor);
    const indice = this.assinaturas.findIndex(
      (a) => a.alvoId === alvo?.id && a.tenantId === tenantId && a.referencia === referencia,
    );
    if (indice >= 0) this.assinaturas.splice(indice, 1);
    return Promise.resolve();
  }

  devidos(_tx: TransacaoEmMemoria, agora: Instant): Promise<AlvoDevido[]> {
    return Promise.resolve(
      [...this.alvos.values()]
        .filter(
          (a) =>
            a.ativo &&
            this.assinaturas.some((s) => s.alvoId === a.id) &&
            !a.proximaExecucao?.ehDepoisDe(agora),
        )
        .map((a) => ({
          id: a.id,
          tipo: a.tipo,
          valor: a.valor,
          ...(a.ultimaJanelaFim === undefined ? {} : { ultimaJanelaFim: a.ultimaJanelaFim }),
        })),
    );
  }

  sonda(): Promise<AlvoDevido | undefined> {
    const [alvo] = [...this.alvos.values()]
      .filter((a) => a.ativo && this.assinaturas.some((s) => s.alvoId === a.id))
      .sort((x, y) => (x.proximaExecucao?.epochMs ?? 0) - (y.proximaExecucao?.epochMs ?? 0));
    if (alvo === undefined) return Promise.resolve(undefined);
    return Promise.resolve({
      id: alvo.id,
      tipo: alvo.tipo,
      valor: alvo.valor,
      ...(alvo.ultimaJanelaFim === undefined ? {} : { ultimaJanelaFim: alvo.ultimaJanelaFim }),
    });
  }

  travar(_tx: TransacaoEmMemoria, alvoId: Uuid): Promise<AlvoParaEntrega | undefined> {
    const alvo = this.alvos.get(alvoId);
    if (alvo === undefined) return Promise.resolve(undefined);
    const porTenant = new Map<Uuid, Uuid[]>();
    for (const s of this.assinaturas.filter((a) => a.alvoId === alvoId)) {
      porTenant.set(s.tenantId, [...(porTenant.get(s.tenantId) ?? []), s.referencia]);
    }
    return Promise.resolve({
      id: alvo.id,
      tipo: alvo.tipo,
      valor: alvo.valor,
      ...(alvo.ultimaChave === undefined ? {} : { ultimaChave: alvo.ultimaChave }),
      falhasConsecutivas: alvo.falhasConsecutivas,
      assinantes: [...porTenant].map(([tenantId, referencias]) => ({ tenantId, referencias })),
    });
  }

  registrarSucesso(
    _tx: TransacaoEmMemoria,
    alvoId: Uuid,
    em: Instant,
    janela: JanelaDaCaptura,
    chave: string,
  ) {
    const alvo = this.alvos.get(alvoId);
    if (alvo !== undefined) {
      Object.assign(alvo, { ultimoSucesso: em, ultimaJanelaFim: janela.fim, ultimaChave: chave });
      alvo.falhasConsecutivas = 0;
      delete alvo.proximaExecucao;
    }
    return Promise.resolve();
  }

  registrarFalha(_tx: TransacaoEmMemoria, alvoId: Uuid, falhas: number, proxima: Instant) {
    const alvo = this.alvos.get(alvoId);
    if (alvo !== undefined)
      Object.assign(alvo, { falhasConsecutivas: falhas, proximaExecucao: proxima });
    return Promise.resolve();
  }

  estadoDaFonte(_tx: TransacaoEmMemoria, fonte: string): Promise<EstadoDaFonte> {
    const { situacao, falhasConsecutivas } = this.fontes.get(fonte) ?? {
      situacao: 'operacional',
      falhasConsecutivas: 0,
    };
    return Promise.resolve({ situacao, falhasConsecutivas });
  }

  travarFonte(tx: TransacaoEmMemoria, fonte: string): Promise<EstadoDaFonte> {
    return this.estadoDaFonte(tx, fonte);
  }

  gravarFonte(_tx: TransacaoEmMemoria, fonte: string, estado: EstadoDaFonte, desde?: Instant) {
    const anterior = this.fontes.get(fonte)?.desde;
    const quando = desde ?? anterior;
    this.fontes.set(fonte, { ...estado, ...(quando === undefined ? {} : { desde: quando }) });
    return Promise.resolve();
  }

  tenantsAssinantes(): Promise<Uuid[]> {
    return Promise.resolve([...new Set(this.assinaturas.map((a) => a.tenantId))].sort());
  }

  anteciparAlvos(_tx: TransacaoEmMemoria, agora: Instant): Promise<number> {
    let n = 0;
    for (const alvo of this.alvos.values()) {
      if (alvo.ativo && alvo.proximaExecucao?.ehDepoisDe(agora) === true) {
        alvo.proximaExecucao = agora;
        n++;
      }
    }
    return Promise.resolve(n);
  }

  alvoPorId(_tx: TransacaoEmMemoria, alvoId: Uuid): Promise<AlvoDevido | undefined> {
    const a = this.alvos.get(alvoId);
    if (a?.ativo !== true) return Promise.resolve(undefined);
    return Promise.resolve({
      id: a.id,
      tipo: a.tipo,
      valor: a.valor,
      ...(a.ultimaJanelaFim === undefined ? {} : { ultimaJanelaFim: a.ultimaJanelaFim }),
    });
  }

  gravarProximaRodada(_tx: TransacaoEmMemoria, fonte: string, quando: Instant | null) {
    this.proximasRodadas.set(fonte, quando);
    return Promise.resolve();
  }

  travarAlvoDaOab(_tx: TransacaoEmMemoria, oabId: Uuid): Promise<AlvoDaBusca | undefined> {
    const assinatura = this.assinaturas.find((s) => s.referencia === oabId);
    const alvo = assinatura === undefined ? undefined : this.alvos.get(assinatura.alvoId);
    if (alvo?.ativo !== true || alvo.tipo !== 'oab') return Promise.resolve(undefined);
    return Promise.resolve({
      alvoId: alvo.id,
      oab: alvo.valor,
      ...(alvo.buscaSolicitadaEm === undefined ? {} : { ultimoPedido: alvo.buscaSolicitadaEm }),
    });
  }

  registrarPedido(_tx: TransacaoEmMemoria, alvoId: Uuid, em: Instant) {
    const alvo = this.alvos.get(alvoId);
    if (alvo !== undefined) alvo.buscaSolicitadaEm = em;
    return Promise.resolve();
  }
}
