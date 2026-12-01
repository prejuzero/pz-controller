import { Instant, LocalDate } from '@pz/kernel';

import type {
  AgendaDaCaptura,
  AlvoDaBusca,
  AlvoDevido,
  ExecucaoDaCaptura,
  FiltroDasExecucoes,
  LeituraDoPainel,
  RegistroDeExecucoes,
  AlvoParaEntrega,
  LeituraDoStatus,
  RepositorioDaBuscaAgora,
  RepositorioDaCaptura,
  RepositorioDeAssinaturas,
  SituacaoPublicaDaFonte,
  StatusDaOab,
} from '../application/portas.js';
import type { JanelaDaCaptura, TipoDeAlvo } from '../domain/alvo.js';
import type { EstadoDaFonte } from '../domain/fonte.js';
import type { Transacao } from '@pz/db';
import type { Uuid } from '@pz/kernel';

const paraData = (data: LocalDate) => new Date(Date.UTC(data.ano, data.mes - 1, data.dia));
const deData = (data: Date) =>
  LocalDate.de(data.getUTCFullYear(), data.getUTCMonth() + 1, data.getUTCDate());

/** Assinaturas no tenant da transação (RLS); o alvo, global, é criado sob demanda. */
export class AssinaturasPostgres implements RepositorioDeAssinaturas<Transacao> {
  async obterOuCriarAlvo(
    tx: Transacao,
    tipo: TipoDeAlvo,
    valor: string,
    idNovo: Uuid,
  ): Promise<Uuid> {
    // ON CONFLICT: dois tenants assinando a mesma OAB ao mesmo tempo ficam com o mesmo alvo.
    const [linha] = await tx.$queryRaw<{ id: string }[]>`
      INSERT INTO alvo_monitoramento (id, tipo, valor) VALUES (${idNovo}::uuid, ${tipo}::tipo_alvo, ${valor})
      ON CONFLICT (tipo, valor) DO UPDATE SET valor = EXCLUDED.valor
      RETURNING id`;
    if (linha === undefined) throw new Error('alvo_monitoramento sem id após o upsert');
    return linha.id as Uuid;
  }

  async assinar(tx: Transacao, alvoId: Uuid, tenantId: Uuid, referencia: Uuid): Promise<void> {
    await tx.alvoAssinante.createMany({
      data: [{ alvoId, tenantId, referencia }],
      skipDuplicates: true,
    });
  }

  async desassinar(
    tx: Transacao,
    tipo: TipoDeAlvo,
    valor: string,
    tenantId: Uuid,
    referencia: Uuid,
  ): Promise<void> {
    await tx.alvoAssinante.deleteMany({ where: { tenantId, referencia, alvo: { tipo, valor } } });
  }
}

/** Planejamento e entrega, na transação do papel sistema (atravessa tenants). */
export class CapturaPostgres implements RepositorioDaCaptura<Transacao> {
  async devidos(tx: Transacao, agora: Instant): Promise<AlvoDevido[]> {
    const linhas = await tx.alvoMonitoramento.findMany({
      where: {
        ativo: true,
        assinantes: { some: {} },
        OR: [{ proximaExecucao: null }, { proximaExecucao: { lte: new Date(agora.epochMs) } }],
      },
      select: { id: true, tipo: true, valor: true, ultimaJanelaFim: true },
      orderBy: { id: 'asc' },
    });
    return linhas.map((l) => ({
      id: l.id as Uuid,
      tipo: l.tipo,
      valor: l.valor,
      ...(l.ultimaJanelaFim === null ? {} : { ultimaJanelaFim: deData(l.ultimaJanelaFim) }),
    }));
  }

  async sonda(tx: Transacao): Promise<AlvoDevido | undefined> {
    const linha = await tx.alvoMonitoramento.findFirst({
      where: { ativo: true, assinantes: { some: {} } },
      select: { id: true, tipo: true, valor: true, ultimaJanelaFim: true },
      orderBy: [{ proximaExecucao: { sort: 'asc', nulls: 'first' } }, { id: 'asc' }],
    });
    if (linha === null) return undefined;
    return {
      id: linha.id as Uuid,
      tipo: linha.tipo,
      valor: linha.valor,
      ...(linha.ultimaJanelaFim === null ? {} : { ultimaJanelaFim: deData(linha.ultimaJanelaFim) }),
    };
  }

  async travar(tx: Transacao, alvoId: Uuid): Promise<AlvoParaEntrega | undefined> {
    const [alvo] = await tx.$queryRaw<
      {
        id: string;
        tipo: TipoDeAlvo;
        valor: string;
        ultima_chave: string | null;
        falhas_consecutivas: number;
      }[]
    >`SELECT id, tipo::text AS tipo, valor, ultima_chave, falhas_consecutivas
      FROM alvo_monitoramento WHERE id = ${alvoId}::uuid FOR UPDATE`;
    if (alvo === undefined) return undefined;
    const assinaturas = await tx.alvoAssinante.findMany({
      where: { alvoId },
      select: { tenantId: true, referencia: true },
      orderBy: [{ tenantId: 'asc' }, { referencia: 'asc' }],
    });
    const porTenant = new Map<Uuid, Uuid[]>();
    for (const { tenantId, referencia } of assinaturas) {
      porTenant.set(tenantId as Uuid, [
        ...(porTenant.get(tenantId as Uuid) ?? []),
        referencia as Uuid,
      ]);
    }
    return {
      id: alvo.id as Uuid,
      tipo: alvo.tipo,
      valor: alvo.valor,
      ...(alvo.ultima_chave === null ? {} : { ultimaChave: alvo.ultima_chave }),
      falhasConsecutivas: alvo.falhas_consecutivas,
      assinantes: [...porTenant].map(([tenantId, referencias]) => ({ tenantId, referencias })),
    };
  }

  async registrarSucesso(
    tx: Transacao,
    alvoId: Uuid,
    em: Instant,
    janela: JanelaDaCaptura,
    chave: string,
  ): Promise<void> {
    await tx.alvoMonitoramento.update({
      where: { id: alvoId },
      data: {
        ultimoSucesso: new Date(em.epochMs),
        ultimaJanelaFim: paraData(janela.fim),
        ultimaChave: chave,
        falhasConsecutivas: 0,
        proximaExecucao: null,
      },
    });
  }

  async registrarFalha(
    tx: Transacao,
    alvoId: Uuid,
    falhas: number,
    proximaExecucao: Instant,
  ): Promise<void> {
    await tx.alvoMonitoramento.update({
      where: { id: alvoId },
      data: { falhasConsecutivas: falhas, proximaExecucao: new Date(proximaExecucao.epochMs) },
    });
  }

  async estadoDaFonte(tx: Transacao, fonte: string): Promise<EstadoDaFonte> {
    const linha = await tx.fonteCaptura.findUnique({
      where: { id: fonte },
      select: { situacao: true, falhasConsecutivas: true },
    });
    return linha ?? { situacao: 'operacional', falhasConsecutivas: 0 };
  }

  async travarFonte(tx: Transacao, fonte: string): Promise<EstadoDaFonte> {
    // ON CONFLICT DO NOTHING + FOR UPDATE: a primeira falha cria a linha sem corrida.
    await tx.$executeRaw`INSERT INTO fonte_captura (id) VALUES (${fonte}) ON CONFLICT (id) DO NOTHING`;
    const [linha] = await tx.$queryRaw<{ situacao: EstadoDaFonte['situacao']; falhas: number }[]>`
      SELECT situacao::text AS situacao, falhas_consecutivas AS falhas
      FROM fonte_captura WHERE id = ${fonte} FOR UPDATE`;
    if (linha === undefined) throw new Error('fonte_captura sem linha após o insert');
    return { situacao: linha.situacao, falhasConsecutivas: linha.falhas };
  }

  async gravarFonte(
    tx: Transacao,
    fonte: string,
    estado: EstadoDaFonte,
    desde?: Instant,
  ): Promise<void> {
    await tx.fonteCaptura.update({
      where: { id: fonte },
      data: {
        situacao: estado.situacao,
        falhasConsecutivas: estado.falhasConsecutivas,
        ...(desde === undefined ? {} : { desde: new Date(desde.epochMs) }),
      },
    });
  }

  async tenantsAssinantes(tx: Transacao): Promise<Uuid[]> {
    const linhas = await tx.alvoAssinante.findMany({
      distinct: ['tenantId'],
      select: { tenantId: true },
      orderBy: { tenantId: 'asc' },
    });
    return linhas.map((l) => l.tenantId as Uuid);
  }

  async anteciparAlvos(tx: Transacao, agora: Instant): Promise<number> {
    const quando = new Date(agora.epochMs);
    const { count } = await tx.alvoMonitoramento.updateMany({
      where: { ativo: true, proximaExecucao: { gt: quando } },
      data: { proximaExecucao: quando },
    });
    return count;
  }

  async alvoPorId(tx: Transacao, alvoId: Uuid): Promise<AlvoDevido | undefined> {
    const l = await tx.alvoMonitoramento.findFirst({
      where: { id: alvoId, ativo: true },
      select: { id: true, tipo: true, valor: true, ultimaJanelaFim: true },
    });
    if (l === null) return undefined;
    return {
      id: l.id as Uuid,
      tipo: l.tipo,
      valor: l.valor,
      ...(l.ultimaJanelaFim === null ? {} : { ultimaJanelaFim: deData(l.ultimaJanelaFim) }),
    };
  }

  async gravarProximaRodada(tx: Transacao, fonte: string, quando: Instant | null): Promise<void> {
    const proximaRodada = quando === null ? null : new Date(quando.epochMs);
    await tx.fonteCaptura.upsert({
      where: { id: fonte },
      create: { id: fonte, proximaRodada },
      update: { proximaRodada },
    });
  }
}

/** Pedido de busca manual no tenant da transação: a OAB pela assinatura (RLS), o alvo travado. */
export class BuscaAgoraPostgres implements RepositorioDaBuscaAgora<Transacao> {
  async travarAlvoDaOab(tx: Transacao, oabId: Uuid): Promise<AlvoDaBusca | undefined> {
    const [linha] = await tx.$queryRaw<
      { id: string; valor: string; busca_solicitada_em: Date | null }[]
    >`SELECT a.id, a.valor, a.busca_solicitada_em
        FROM alvo_assinante s JOIN alvo_monitoramento a ON a.id = s.alvo_id
       WHERE s.referencia = ${oabId}::uuid AND a.tipo = 'oab' AND a.ativo
       LIMIT 1
         FOR UPDATE OF a`;
    if (linha === undefined) return undefined;
    return {
      alvoId: linha.id as Uuid,
      oab: linha.valor,
      ...(linha.busca_solicitada_em === null
        ? {}
        : { ultimoPedido: Instant.deEpochMs(linha.busca_solicitada_em.getTime()) }),
    };
  }

  async registrarPedido(tx: Transacao, alvoId: Uuid, em: Instant): Promise<void> {
    await tx.alvoMonitoramento.update({
      where: { id: alvoId },
      data: { buscaSolicitadaEm: new Date(em.epochMs) },
    });
  }
}

const instante = (data: Date | null) => (data === null ? null : Instant.deEpochMs(data.getTime()));

/** Status no tenant da transação: as assinaturas vêm pela RLS; alvo e fonte são globais. */
export class LeituraDoStatusPostgres implements LeituraDoStatus<Transacao> {
  async oabs(tx: Transacao): Promise<StatusDaOab[]> {
    const linhas = await tx.alvoAssinante.findMany({
      where: { alvo: { tipo: 'oab' } },
      select: {
        referencia: true,
        alvo: {
          select: {
            valor: true,
            ultimoSucesso: true,
            proximaExecucao: true,
            falhasConsecutivas: true,
            buscaSolicitadaEm: true,
          },
        },
      },
      orderBy: { alvo: { valor: 'asc' } },
    });
    return linhas.map(({ referencia, alvo }) => ({
      oabId: referencia as Uuid,
      oab: alvo.valor,
      ultimoSucesso: instante(alvo.ultimoSucesso),
      proximaExecucao: instante(alvo.proximaExecucao),
      falhasConsecutivas: alvo.falhasConsecutivas,
      ultimoPedido: instante(alvo.buscaSolicitadaEm),
    }));
  }

  async fonte(tx: Transacao, fonte: string): Promise<SituacaoPublicaDaFonte> {
    const linha = await tx.fonteCaptura.findUnique({
      where: { id: fonte },
      select: { situacao: true, desde: true, proximaRodada: true },
    });
    return {
      id: fonte,
      situacao: linha?.situacao ?? 'operacional',
      desde: instante(linha?.desde ?? null),
      proximaRodada: instante(linha?.proximaRodada ?? null),
    };
  }
}

/** Execuções da captura (PZ-373): o worker grava como sistema, na transação do resultado. */
export class ExecucoesPostgres implements RegistroDeExecucoes<Transacao> {
  async registrar(tx: Transacao, e: ExecucaoDaCaptura): Promise<void> {
    await tx.capturaExecucao.create({
      data: {
        id: e.id,
        alvoId: e.alvoId,
        tipo: e.tipo,
        valor: e.valor,
        origem: e.origem,
        rodada: e.rodada,
        janelaInicio: paraData(e.janela.inicio),
        janelaFim: paraData(e.janela.fim),
        iniciadaEm: new Date(e.iniciadaEm.epochMs),
        concluidaEm: new Date(e.concluidaEm.epochMs),
        situacao: e.situacao,
        publicacoes: e.publicacoes,
        tenants: e.tenants,
        erro: e.erro,
      },
    });
  }
}

/** Leitura do painel da PrejuZero (api): tabelas globais da captura. */
export class LeituraDoPainelPostgres implements LeituraDoPainel<Transacao> {
  async execucoes(tx: Transacao, f: FiltroDasExecucoes): Promise<ExecucaoDaCaptura[]> {
    const linhas = await tx.capturaExecucao.findMany({
      where: {
        ...(f.situacao === undefined ? {} : { situacao: f.situacao }),
        ...(f.origem === undefined ? {} : { origem: f.origem }),
        ...(f.valor === undefined ? {} : { valor: { contains: f.valor.toUpperCase() } }),
        // UUIDv7: o id cresce com o tempo, então serve de cursor (mais nova primeiro).
        ...(f.depoisDe === undefined ? {} : { id: { lt: f.depoisDe } }),
      },
      orderBy: { id: 'desc' },
      take: f.limite,
    });
    return linhas.map((l) => ({
      id: l.id as Uuid,
      alvoId: l.alvoId as Uuid,
      tipo: l.tipo,
      valor: l.valor,
      origem: l.origem as ExecucaoDaCaptura['origem'],
      rodada: l.rodada,
      janela: { inicio: deData(l.janelaInicio), fim: deData(l.janelaFim) },
      iniciadaEm: Instant.deEpochMs(l.iniciadaEm.getTime()),
      concluidaEm: Instant.deEpochMs(l.concluidaEm.getTime()),
      situacao: l.situacao as ExecucaoDaCaptura['situacao'],
      publicacoes: l.publicacoes,
      tenants: l.tenants,
      erro: l.erro,
    }));
  }

  async agenda(tx: Transacao, fonte: string, desde: Instant): Promise<AgendaDaCaptura> {
    const ativos = { ativo: true, assinantes: { some: {} } } as const;
    const quando = new Date(desde.epochMs);
    const [linhaDaFonte, alvosAtivos, alvosEmRecuo, execucoes, falhas] = await Promise.all([
      tx.fonteCaptura.findUnique({
        where: { id: fonte },
        select: { situacao: true, desde: true, proximaRodada: true },
      }),
      tx.alvoMonitoramento.count({ where: ativos }),
      tx.alvoMonitoramento.count({ where: { ...ativos, falhasConsecutivas: { gt: 0 } } }),
      tx.capturaExecucao.count({ where: { iniciadaEm: { gte: quando } } }),
      tx.capturaExecucao.count({ where: { iniciadaEm: { gte: quando }, situacao: 'falha' } }),
    ]);
    return {
      fonte: {
        id: fonte,
        situacao: linhaDaFonte?.situacao ?? 'operacional',
        desde: instante(linhaDaFonte?.desde ?? null),
        proximaRodada: instante(linhaDaFonte?.proximaRodada ?? null),
      },
      alvosAtivos,
      alvosEmRecuo,
      execucoesNasUltimas24h: execucoes,
      falhasNasUltimas24h: falhas,
    };
  }
}
