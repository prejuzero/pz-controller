import { randomBytes } from 'node:crypto';

import { CapturaEmMemoria } from '@pz/captura';
import { carregarAmbiente } from '@pz/config/env';
import {
  AcessosEmMemoria,
  CredenciaisEmMemoria,
  PerfisEmMemoria,
  SegundoFatorEmMemoria,
  SessoesEmMemoria,
  TentativasEmMemoria,
} from '@pz/identidade';
import { FixedClock, gerarUuidV7, Instant, LocalDate, OutboxEmMemoria } from '@pz/kernel';
import { TabelaEmMemoria } from '@pz/prazos';
import { afterAll, beforeAll, describe, expect, it } from 'vitest';

import { esquemaApi } from '../ambiente.js';
import { criarApi } from '../app.js';
import { termosEmMemoria } from '../termos/termos-de-teste.js';

import type { NestFastifyApplication } from '@nestjs/platform-fastify';
import type { CodigoPerfil } from '@pz/identidade';
import type { TransacaoEmMemoria, Uuid } from '@pz/kernel';
import type { PublicacaoDoTenant, RepositorioDeLeitura } from '@pz/publicacoes';

/** Publicações do escritório (HU18). Dados FICTÍCIOS. */
const PLATAFORMA = gerarUuidV7();
const ESCRITORIO = gerarUuidV7();
const relogio = new FixedClock(Instant.deIso('2026-10-07T12:00:00Z'));
const sessoes = new SessoesEmMemoria();
const perfis = new PerfisEmMemoria();
const auditados: string[] = [];
const capturaDoEscritorio = new CapturaEmMemoria();
const pedidosDeBusca = new OutboxEmMemoria();
let api: NestFastifyApplication;
const termos = termosEmMemoria();
const ID = gerarUuidV7();
const publicacao: PublicacaoDoTenant = {
  id: ID,
  fonte: 'djen',
  idExterno: '1',
  numeroCnj: null,
  dataDisponibilizacao: '2026-10-06',
  teor: 'Intimação FICTÍCIA.',
  urlFonte: 'https://exemplo.invalid/certidao',
  processoId: null,
  oabId: null,
  recebidaEm: new Date('2026-10-07T10:00:00Z'),
  capturadoEm: new Date('2026-10-07T09:00:00Z'),
  lidaEm: null,
  lidaPor: null,
  siglaTribunal: 'TJSP',
  tipoComunicacao: 'Intimação',
  // Capturada pelo nome do escritório (HU42): espera conferência.
  conferencia: 'pendente',
};
const conferidas: string[] = [];
const lidas: Uuid[] = [];
const leitura: RepositorioDeLeitura<TransacaoEmMemoria> = {
  listar: () => Promise.resolve([publicacao]),
  buscar: (_tx, id) => Promise.resolve(id === ID ? publicacao : undefined),
  marcarLida: (_tx, id) => Promise.resolve(id === ID && lidas.push(id) === 1),
  contarNovas: () => Promise.resolve(1),
  buscarComFiltros: () => Promise.resolve([]),
  contarNaBusca: () => Promise.resolve(0),
  conteudosComTexto: () => Promise.resolve([]),
};

const tokens = new Map<string, string>();
async function entrarComo(nome: string, perfil: CodigoPerfil, tenantId: string) {
  const usuarioId = gerarUuidV7();
  perfis.atribuir(usuarioId, perfil);
  const token = randomBytes(32).toString('base64url');
  const agora = relogio.agora();
  await sessoes.gravar(token, {
    id: gerarUuidV7(),
    usuarioId,
    tenantId: tenantId as never,
    nivel: 'completo',
    segundoFatorAtivo: true,
    criadaEm: agora,
    ultimoUso: agora,
  });
  tokens.set(nome, token);
}

const pedir = (quem: string, method: 'GET' | 'POST', url: string, payload?: object) =>
  api.inject({
    method,
    url,
    headers: { authorization: `Bearer ${tokens.get(quem) ?? ''}` },
    ...(payload === undefined ? {} : { payload }),
  });

beforeAll(async () => {
  api = await criarApi({
    termos: termos.dependencias,
    statusDaCaptura: {
      unidade: pedidosDeBusca,
      leitura: {
        fonte: () =>
          Promise.resolve({
            id: 'djen',
            situacao: 'degradada' as const,
            desde: Instant.deIso('2026-10-07T08:00:00Z'),
            proximaRodada: Instant.deIso('2026-10-07T14:00:00Z'),
          }),
        oabs: () =>
          Promise.resolve([
            {
              oabId: ID,
              oab: '123456/SP',
              ultimoSucesso: Instant.deIso('2026-10-06T21:00:00Z'),
              proximaExecucao: null,
              falhasConsecutivas: 3,
              ultimoPedido: Instant.deIso('2026-10-07T11:58:00Z'),
            },
          ]),
      },
      busca: capturaDoEscritorio,
      painel: {
        execucoes: (_tx, filtro) =>
          Promise.resolve(
            filtro.situacao === 'entregue'
              ? []
              : [
                  {
                    id: ID,
                    alvoId: ID,
                    tipo: 'oab' as const,
                    valor: '123456/SP',
                    origem: 'agendada' as const,
                    rodada: null,
                    janela: { inicio: LocalDate.de(2026, 10, 6), fim: LocalDate.de(2026, 10, 7) },
                    iniciadaEm: Instant.deIso('2026-10-07T10:00:00Z'),
                    concluidaEm: Instant.deIso('2026-10-07T10:00:02Z'),
                    situacao: 'falha' as const,
                    publicacoes: null,
                    tenants: null,
                    erro: 'fora do ar',
                  },
                ],
          ),
        agenda: (_tx, fonte) =>
          Promise.resolve({
            fonte: {
              id: fonte,
              situacao: 'operacional' as const,
              desde: null,
              proximaRodada: null,
            },
            alvosAtivos: 1,
            alvosEmRecuo: 1,
            execucoesNasUltimas24h: 1,
            falhasNasUltimas24h: 1,
          }),
      },
      trilha: { registrar: (_tx, e) => Promise.resolve(void auditados.push(e.tipo)) },
      outbox: pedidosDeBusca,
    },
    publicacoes: {
      unidade: new OutboxEmMemoria(),
      leitura: leitura,
      trilha: { registrar: (_tx, e) => Promise.resolve(void auditados.push(e.tipo)) },
      conferencia: () => ({
        publicacoes: {
          registrarConteudo: () => Promise.reject(new Error('não usado')),
          registrarDestinatario: () => Promise.reject(new Error('não usado')),
          conferir: (_tx, _t, _id, d) =>
            Promise.resolve(conferidas.length === 0 && conferidas.push(d.conferencia) === 1),
        },
        obterProcesso: () => Promise.reject(new Error('sem número, não cria processo')),
        outbox: new OutboxEmMemoria(),
      }),
    },
    ambiente: carregarAmbiente(esquemaApi, {
      NODE_ENV: 'test',
      DATABASE_URL: 'postgresql://pz_dev:pz_dev_local@127.0.0.1:5432/prejuzero',
      REDIS_URL: 'redis://127.0.0.1:6379',
      S3_REGION: 'us-east-1',
      CHAVE_CIFRAGEM: randomBytes(32).toString('base64'),
    }),
    relogio,
    verificadores: [],
    identidade: {
      credenciais: new CredenciaisEmMemoria(),
      sessoes,
      segundoFator: new SegundoFatorEmMemoria(),
      tentativas: new TentativasEmMemoria(),
      acessos: new AcessosEmMemoria(),
      perfis,
    },
    janelaDeRequisicoes: { registrar: () => Promise.resolve(1) },
    resumoDaPublicacao: (conteudoId) =>
      Promise.resolve(
        conteudoId === ID
          ? {
              situacao: 'ok' as const,
              texto: 'Resumo FICTÍCIO.',
              providencia: null,
              trechos: ['Intimação FICTÍCIA.'],
              modelo: 'modelo-ficticio',
              versaoPrompt: 'resumir-publicacao@0.3.0',
              motivo: null,
            }
          : undefined,
      ),
    tabelaDePrazos: (() => {
      const tabela = new TabelaEmMemoria();
      return {
        unidade: new OutboxEmMemoria(),
        tipos: tabela,
        tabela,
        trilha: {
          registrar: (tx, entrada) => {
            (tx as { aoConfirmar(f: () => void): void }).aoConfirmar(() =>
              auditados.push(entrada.tipo),
            );
            return Promise.resolve();
          },
        },
        outbox: new OutboxEmMemoria(),
      };
    })(),
  });
  await api.init();
  await api.getHttpAdapter().getInstance().ready();
  await entrarComo('ana', 'curador', PLATAFORMA);
  await entrarComo('caio', 'advogado', ESCRITORIO);
  await entrarComo('adm', 'admin_plataforma', PLATAFORMA);
});

afterAll(async () => {
  await api.close();
});

describe('publicações do escritório (HU18)', () => {
  it('lista, detalha e marca como lida uma vez; inexistente é 404', async () => {
    const lista = await pedir('caio', 'GET', '/v1/publicacoes?novas=true&limite=10');
    expect(lista.statusCode).toBe(200);
    expect(lista.json()).toMatchObject({
      itens: [{ id: ID, siglaTribunal: 'TJSP', lidaEm: null }],
      proximoCursor: null,
    });
    expect((await pedir('caio', 'GET', `/v1/publicacoes/${ID}`)).json()).toMatchObject({
      teor: 'Intimação FICTÍCIA.',
      capturadoEm: '2026-10-07T09:00:00.000Z',
    });
    expect((await pedir('caio', 'POST', `/v1/publicacoes/${ID}/lida`)).statusCode).toBe(204);
    expect((await pedir('caio', 'POST', `/v1/publicacoes/${ID}/lida`)).statusCode).toBe(204);
    expect(auditados.filter((t) => t === 'publicacoes.publicacao-lida')).toHaveLength(1);
    expect((await pedir('caio', 'GET', `/v1/publicacoes/${gerarUuidV7()}`)).statusCode).toBe(404);
    expect((await pedir('caio', 'POST', `/v1/publicacoes/${gerarUuidV7()}/lida`)).statusCode).toBe(
      404,
    );
    expect((await pedir('caio', 'GET', '/v1/publicacoes/abc')).statusCode).toBe(400);
    expect((await pedir('caio', 'GET', '/v1/publicacoes?limite=0')).statusCode).toBe(400);
  });
});

describe('conferência da publicação capturada pelo nome (HU42)', () => {
  it('lista com a situação, descarta uma vez e valida a decisão', async () => {
    const lista = await pedir('caio', 'GET', '/v1/publicacoes?conferir=true');
    expect(lista.json()).toMatchObject({ itens: [{ id: ID, conferencia: 'pendente' }] });
    const conferir = (decisao: string) =>
      pedir('caio', 'POST', `/v1/publicacoes/${ID}/conferencia`, { decisao });
    expect((await conferir('descartar')).statusCode).toBe(204);
    expect(conferidas).toEqual(['descartada']);
    expect(auditados).toContain('publicacoes.publicacao-descartada');
    expect((await conferir('descartar')).statusCode).toBe(409);
    expect((await conferir('talvez')).statusCode).toBe(400);
  });
});

describe('status da captura (HU19)', () => {
  it('fonte e OABs do escritório, com instantes em ISO', async () => {
    const status = await pedir('caio', 'GET', '/v1/captura/status');
    expect(status.statusCode).toBe(200);
    expect(status.json()).toEqual({
      fonte: {
        id: 'djen',
        situacao: 'degradada',
        desde: '2026-10-07T08:00:00.000Z',
        proximaRodada: '2026-10-07T14:00:00.000Z',
      },
      oabs: [
        {
          oabId: ID,
          oab: '123456/SP',
          ultimoSucesso: '2026-10-06T21:00:00.000Z',
          proximaExecucao: null,
          falhasConsecutivas: 3,
          buscaAgoraLiberadaEm: '2026-10-07T12:03:00.000Z',
        },
      ],
    });
  });

  it('buscar agora: 202 com o instante do servidor, 409 antes de 5 minutos, 404 sem a OAB', async () => {
    const oabId = gerarUuidV7();
    await capturaDoEscritorio.assinar(
      undefined as never,
      await capturaDoEscritorio.obterOuCriarAlvo(
        undefined as never,
        'oab',
        '123456/SP',
        gerarUuidV7(),
      ),
      ESCRITORIO,
      oabId,
    );
    const buscar = (id: string) => pedir('caio', 'POST', `/v1/captura/oabs/${id}/buscar-agora`);
    const r = await buscar(oabId);
    expect(r.statusCode).toBe(202);
    expect(r.json()).toEqual({ solicitadaEm: '2026-10-07T12:00:00.000Z' });
    expect(auditados).toContain('captura.busca-solicitada');
    expect(pedidosDeBusca.pendentes().map((e) => e.tipo)).toEqual(['BuscaAgoraSolicitada']);
    expect((await buscar(oabId)).statusCode).toBe(409);
    expect((await buscar(gerarUuidV7())).statusCode).toBe(404);
  });
});

describe('resumo da publicação por IA (HU62)', () => {
  it('rotulado como IA, com os trechos; publicação de fora do escritório é 404', async () => {
    const r = await pedir('caio', 'GET', `/v1/publicacoes/${ID}/resumo`);
    expect(r.statusCode).toBe(200);
    expect(r.json()).toEqual({
      resumo: {
        texto: 'Resumo FICTÍCIO.',
        providencia: null,
        trechos: ['Intimação FICTÍCIA.'],
        geradoPorIa: true,
        modelo: 'modelo-ficticio',
        versaoPrompt: 'resumir-publicacao@0.3.0',
      },
    });
    expect((await pedir('caio', 'GET', `/v1/publicacoes/${gerarUuidV7()}/resumo`)).statusCode).toBe(
      404,
    );
  });
});

describe('painel da captura (PZ-373)', () => {
  it('a administração da plataforma vê execuções e agenda; o escritório não', async () => {
    const execucoes = await pedir('adm', 'GET', '/v1/admin/captura/execucoes');
    expect(execucoes.statusCode).toBe(200);
    expect(execucoes.json()).toEqual({
      itens: [
        {
          id: ID,
          alvoId: ID,
          tipo: 'oab',
          valor: '123456/SP',
          origem: 'agendada',
          rodada: null,
          janelaInicio: '2026-10-06',
          janelaFim: '2026-10-07',
          iniciadaEm: '2026-10-07T10:00:00.000Z',
          concluidaEm: '2026-10-07T10:00:02.000Z',
          situacao: 'falha',
          publicacoes: null,
          tenants: null,
          erro: 'fora do ar',
        },
      ],
      proximoCursor: null,
    });
    expect(
      (await pedir('adm', 'GET', '/v1/admin/captura/execucoes?situacao=entregue')).json(),
    ).toEqual({ itens: [], proximoCursor: null });
    expect((await pedir('adm', 'GET', '/v1/admin/captura/execucoes?situacao=x')).statusCode).toBe(
      400,
    );
    const agenda = await pedir('adm', 'GET', '/v1/admin/captura/agenda');
    expect(agenda.json()).toMatchObject({
      fonte: { id: 'djen', situacao: 'operacional', desde: null, proximaRodada: null },
      alvosEmRecuo: 1,
    });
    expect((await pedir('caio', 'GET', '/v1/admin/captura/agenda')).statusCode).toBe(403);
  });
});
