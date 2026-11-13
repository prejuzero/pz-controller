import { Module } from '@nestjs/common';
import { DiscoveryModule } from '@nestjs/core';
import { DESCRITOR_ANTHROPIC, ProvedorIaAnthropic } from '@pz/adapter-anthropic';
import { DESCRITOR_DJEN, FontePublicacoesDjen } from '@pz/adapter-djen';
import { DESCRITOR_GEMINI, DESCRITOR_GEMINI_PAGO, ProvedorIaGemini } from '@pz/adapter-gemini';
import { DESCRITOR_OPENAI, ProvedorIaOpenAi } from '@pz/adapter-openai';
import { ArmazenamentoS3 } from '@pz/adapter-s3';
import { criarProvedorEmailSes, DESCRITOR_SES, WebhooksSes } from '@pz/adapter-ses';
import { DESCRITOR_SMTP, ProvedorEmailSmtp } from '@pz/adapter-smtp';
import { DESCRITOR_WEBHOOK_HTTP, EntregadorWebhookHttp } from '@pz/adapter-webhook-http';
import {
  ContadorDeUsoDeIaRedis,
  PainelRedis,
  PublicarSituacaoDasIntegracoes,
} from '@pz/administracao';
import {
  AuditarEvento,
  CadeiaPostgres,
  sha256,
  TrilhaPostgres,
  VerificarIntegridade,
} from '@pz/auditoria';
import {
  AdvogadosPostgres,
  CamposSensiveisPostgres,
  ConferenciasPostgres,
  ConsultarConferencias,
  ConsultarProcesso,
  ExportacaoDoCadastroPostgres,
  ImportacoesPostgres,
  ObterOuCriarProcesso,
  ProcessarImportacaoDeProcessos,
  ProcessosPostgres,
  RecifrarCamposSensiveis,
  TenantsComConferenciaPostgres,
} from '@pz/cadastro';
import {
  CacheDeDiasNaoUteisRedis,
  ConsultarAnosSemCalendario,
  ConsultarDiasNaoUteis,
  EventosGlobaisPostgres,
  FeriadosLocaisPostgres,
  InvalidarCacheDoCalendario,
} from '@pz/calendario';
import {
  AssinaturasPostgres,
  CapturaPostgres,
  ExecucoesPostgres,
  ExecutarCaptura,
  ManterAssinaturas,
  PlanejarBuscaAgora,
  PlanejarCaptura,
  RegistrarProximaRodada,
} from '@pz/captura';
import {
  CienciaPostgres,
  EmitirLinkDeCiencia,
  RegistrarIndicioDeCiencia,
  TokensHmac,
} from '@pz/ciencia';
import {
  CandidatosPostgres,
  ClassificacoesPostgres,
  ClassificadorIaPlataforma,
  ClassificarPublicacao,
  RegistrarCandidatoDeCuradoria,
  RegrasPostgres,
  ReprocessarFalhasDaIa,
  ResumidorIaPlataforma,
  ResumirPublicacao,
  ResumosPostgres,
  TaxonomiaPostgres,
} from '@pz/classificacao';
import { Banco, BancoSistema, executarNoTenant, OutboxPostgres } from '@pz/db';
import {
  configuracaoDosProvedores,
  configuracaoPadrao,
  escolherProvedoresIa,
  PlataformaIa,
  promptsPadrao,
} from '@pz/ia';
import {
  EmailsDosUsuariosPostgres,
  DadosDosConvitesPostgres,
  EnviarAvisosDeSeguranca,
  EnviarConvite,
  ExportacaoDaIdentidadePostgres,
  NomesDosUsuariosPostgres,
  RecifrarSegredosDoSegundoFator,
  SegredosDoSegundoFatorPostgres,
  SessoesRedis,
  TenantsPostgres,
  UsuariosComPermissaoPostgres,
} from '@pz/identidade';
import {
  CifraVersionada,
  protecaoDeCampos,
  ProvedorChavesLocal,
  RegistroDeAdaptadores,
} from '@pz/integracoes';
import { SystemClock } from '@pz/kernel';
import {
  AvisarNovaIntimacao,
  AvisarSituacaoDaFonte,
  CancelarLembretes,
  ConsentimentosPostgres,
  DispararLembretes,
  EnviarNotificacao,
  EnviarResumosDiarios,
  EnviosPostgres,
  ExportacaoDasNotificacoesPostgres,
  LembrarConferencias,
  LembretesPostgres,
  NotificacoesPostgres,
  Notificar,
  PreferenciasPostgres,
  PrepararEnvioManual,
  ProgramarLembretes,
  RegistrarDesfechosDeEntrega,
  RemoverAnexosAntigos,
  SupressaoPostgres,
} from '@pz/notificacoes';
import { criarLogger, registrarErro } from '@pz/observability';
import {
  AgendaDosLembretes,
  BuscarPrazos,
  CalcularPrazoParaProcesso,
  CriarPrazo,
  RessugerirPrazo,
  GerarPrazoDaPublicacao,
  MarcarPrazosVencidos,
  RamosDasClassesPostgres,
  RessugerirPrazosSemData,
  PrazosPostgres,
  RecalcularPrazosDoProcesso,
  RecalcularPrazosPorCalendario,
  RegistrarCienciaNoPrazo,
  ResolverPrazoAplicavel,
  TabelaPostgres,
  TenantsAfetadosPeloCalendario,
} from '@pz/prazos';
import {
  AplicarRetencao,
  EfetivarEncerramentos,
  ExportacoesPostgres,
  GerarExportacao,
  OperacoesDeEncerramentoPostgres,
  OperacoesDeRetencaoPostgres,
} from '@pz/privacidade';
import {
  ClassesVistasPostgres,
  DestinatariosPostgres,
  ExportacaoDasPublicacoesPostgres,
  IngerirCaptura,
  LeituraPostgres,
  ListarPublicacoes,
  PublicacoesPostgres,
  TeoresPostgres,
} from '@pz/publicacoes';
import {
  GerarArquivo,
  GerarRelatorio,
  RelatoriosPostgres,
  RemoverArquivosExpirados,
  RenderizadorPdf,
  RenderizadorXlsx,
} from '@pz/relatorios';
import {
  ConsultarSituacao,
  HistoricoEmMemoria,
  RegistrarHistoricoDeSituacao,
  VerificadorHttp,
} from '@pz/saude';
import { ExportacaoDosTermosPostgres } from '@pz/termos';
import {
  AssinaturasDeWebhookPostgres,
  CriptografiaNode,
  EntregarWebhook,
  EntregasDeWebhookPostgres,
  RegistrarEntregas,
} from '@pz/webhooks';
import { Redis } from 'ioredis';

import { ConsumidorDeAuditoria } from './auditoria/consumidor.js';
import { ConsumidorDoCadastro } from './cadastro/consumidor.js';
import { ConsumidorDoCalendario } from './calendario/consumidor.js';
import { alertasDaCaptura } from './captura/alertas.js';
import { ConsumidorDaCaptura } from './captura/consumidor.js';
import { ConsumidorDaCiencia } from './ciencia/consumidor.js';
import { ConsumidorDaClassificacao } from './classificacao/consumidor.js';
import { registroDeUsoDeIa } from './classificacao/uso-ia.js';
import { DespachanteDeEventos } from './eventos/consome.js';
import { RelayDoOutbox } from './eventos/relay.js';
import {
  AMBIENTE,
  BANCO,
  BANCO_DAS_CONSULTAS,
  BANCO_SISTEMA,
  RECALCULAR_CLASSES_VISTAS,
  TENANTS_COM_PRAZO_SEM_DATA,
  FILAS_RUNTIME,
  FONTE_DO_RELAY,
  LIMPEZA_DO_OUTBOX,
  PROCESSADORES_DE_WEBHOOK,
  REDIS,
  REGISTRO_DE_PROCESSAMENTO,
  RELOGIO,
  TENANTS_DA_PUBLICACAO,
  UNIDADE_DA_LIMPEZA,
  UNIDADE_DE_TRABALHO,
  UNIDADE_DO_RELAY,
  UNIDADE_DOS_WEBHOOKS,
  VERIFICADORES,
} from './fichas.js';
import { Filas } from './filas/runtime.js';
import { ServicoDeFilas } from './filas/servico.js';
import { ConsumidorDeAvisosDeIdentidade } from './identidade/consumidor.js';
import { PublicacaoDaSaudeDasIntegracoes } from './integracoes/saude-das-integracoes.js';
import { RelayDeWebhooks } from './integracoes/webhooks.js';
import { ConsumidorDeNotificacoes } from './notificacoes/consumidor.js';
import { processadorDeEntregas } from './notificacoes/entregas.js';
import { ConsumidorDosEnvios, enviadorDeEmail, linkDoEnvio } from './notificacoes/envios.js';
import { ConsumidorDosLembretes, REPOSITORIO_DE_LEMBRETES } from './notificacoes/lembretes.js';
import { fontesDoResumo } from './notificacoes/resumo.js';
import { ConsumidorDosPrazos } from './prazos/consumidor.js';
import {
  fontesDaGeracao,
  processoNoCalendario,
  recalcularClassesVistas,
  tenantsComPrazoSemData,
  tenantsDaPublicacao,
} from './prazos/processo.js';
import { ConsumidorDaPrivacidade } from './privacidade/consumidor.js';
import { ConsumidorDasPublicacoes } from './publicacoes/consumidor.js';
import { noTenantDoBanco, processoPeloCadastro } from './publicacoes/processos.js';
import { RecursosDoBanco } from './recursos.js';
import { ConsumidorDosRelatorios } from './relatorios/consumidor.js';
import { fonteDosRelatorios } from './relatorios/fonte.js';
import { ConsumidorDeSituacao } from './saude/consumidor.js';
import { ConsumidorDosWebhooks } from './webhooks/consumidor.js';

import type { AmbienteWorker } from './ambiente.js';
import type { FonteDoRelay } from './eventos/relay.js';
import type { ProcessadorDeWebhook } from './integracoes/webhooks.js';
import type { DynamicModule, Provider } from '@nestjs/common';
import type { ArmazemDoPainel } from '@pz/administracao';
import type { DestinoWorm } from '@pz/auditoria';
import type { ProtecaoDeCampos } from '@pz/cadastro';
import type { CacheDeDiasNaoUteis } from '@pz/calendario';
import type { ClassificadorIa, FalhaDaIa, InstrucaoEmbutida, Resumidor } from '@pz/classificacao';
import type { Transacao } from '@pz/db';
import type { ProvedorIaEscolhido } from '@pz/ia';
import type {
  ArmazenamentoArquivos,
  EntregadorWebhook,
  FontePublicacoes,
  ProvedorEmail,
} from '@pz/integracoes';
import type { Clock, OutboxEmMemoria, Uuid } from '@pz/kernel';
import type { EncerradorDeSessoes } from '@pz/privacidade';
import type { VerificadorDeDependencia } from '@pz/saude';

export interface OpcoesWorker {
  readonly ambiente: AmbienteWorker;
  /** Substituições para testes. */
  readonly relogio?: Clock;
  /** Testes: entregador de webhooks sem rede. */
  readonly entregadorWebhook?: EntregadorWebhook;
  readonly verificadores?: readonly VerificadorDeDependencia[];
  /** Outbox em memória no lugar do PostgreSQL (testes unitários, sem banco). */
  readonly outbox?: OutboxEmMemoria;
  /** false nos testes que não sobem Redis: sem filas nem relay. Padrão: true. */
  readonly filas?: boolean;
  /** Processadores de webhook por ID do adaptador (cada adaptador com webhook entra aqui). */
  readonly processadoresDeWebhook?: ReadonlyMap<string, ProcessadorDeWebhook>;
  /** Provedor de e-mail no lugar do SMTP (testes). */
  readonly email?: ProvedorEmail;
  /** Classificador por IA (HU21); nos testes, falso. */
  readonly classificadorIa?: ClassificadorIa;
  readonly resumidorIa?: Resumidor;
  /** Painel do administrador (HU39); nos testes, em memória. */
  readonly painelDeIntegracoes?: ArmazemDoPainel;
  /** Destino WORM no lugar do S3 (testes). */
  readonly worm?: DestinoWorm;
  /** Cache do calendário no lugar do Redis (testes). */
  readonly cacheDoCalendario?: CacheDeDiasNaoUteis;
  /** Sessões no lugar do Redis, para o encerramento de conta (testes). */
  readonly sessoes?: EncerradorDeSessoes;
  /** Armazenamento das exportações LGPD no lugar do S3 (testes). */
  readonly arquivos?: ArmazenamentoArquivos;
  /** Fonte de publicações no lugar do DJEN (testes, sem rede). */
  readonly fonteDePublicacoes?: FontePublicacoes;
}

function verificadoresDoAmbiente(
  ambiente: AmbienteWorker,
  banco: Banco,
  redis: Redis,
): VerificadorDeDependencia[] {
  return [
    // Banco e Redis no protocolo de cada um, pelas mesmas conexões do worker.
    { nome: 'banco', verificar: () => banco.verificar() },
    {
      nome: 'redis',
      verificar: async () => {
        await redis.ping(); // rejeita se o Redis não responder
      },
    },
    ...(ambiente.S3_ENDPOINT === undefined
      ? []
      : [new VerificadorHttp('armazenamento', ambiente.S3_ENDPOINT)]),
  ];
}

const logger = criarLogger('worker');

/** Outbox em memória com a interface de origem do relay (sem contexto de trace). */
function fonteEmMemoria(outbox: OutboxEmMemoria): FonteDoRelay<unknown> {
  return {
    reservarPendentesComContexto: async (transacao, limite) =>
      (await outbox.reservarPendentes(transacao as never, limite)).map((evento) => ({
        evento,
        contexto: {},
      })),
    marcarPublicados: (transacao, ids, em) => outbox.marcarPublicados(transacao as never, ids, em),
  };
}

/** Cópia WORM da auditoria no bucket com object lock (modo COMPLIANCE). */
function wormDoAmbiente(ambiente: AmbienteWorker, relogio: Clock): DestinoWorm {
  const dias = ambiente.AUDITORIA_WORM_RETENCAO_DIAS;
  if (
    dias === undefined &&
    ambiente.NODE_ENV === 'production' &&
    ambiente.S3_ENDPOINT === undefined
  ) {
    throw new Error('Defina AUDITORIA_WORM_RETENCAO_DIAS (prazo legal de retenção da auditoria)');
  }
  const armazenamento = new ArmazenamentoS3(
    {
      bucket: ambiente.AUDITORIA_WORM_BUCKET,
      regiao: ambiente.S3_REGION,
      ...(ambiente.S3_ENDPOINT === undefined ? {} : { endpoint: ambiente.S3_ENDPOINT }),
      ...(ambiente.S3_ENDPOINT_PUBLICO === undefined
        ? {}
        : { endpointPublico: ambiente.S3_ENDPOINT_PUBLICO }),
      ...(ambiente.S3_ACCESS_KEY_ID === undefined || ambiente.S3_SECRET_ACCESS_KEY === undefined
        ? {}
        : {
            credenciais: {
              idChave: ambiente.S3_ACCESS_KEY_ID,
              segredo: ambiente.S3_SECRET_ACCESS_KEY,
            },
          }),
      forcarPathStyle: ambiente.S3_FORCE_PATH_STYLE,
      criptografia: ambiente.S3_ENDPOINT === undefined ? 'AES256' : 'nenhuma',
      tiposPermitidos: ['application/x-ndjson'],
      tamanhoMaximoBytes: 512 * 1024 * 1024,
      retencaoDias: dias ?? 1,
    },
    relogio,
  );
  return {
    gravar: (tenantId, caminho, conteudo) =>
      armazenamento.gravar({
        tenantId: tenantId as Uuid,
        caminho,
        conteudo,
        tipoMime: 'application/x-ndjson',
      }),
  };
}

/**
 * E-mail pelo registro de adaptadores (resiliência, telemetria e saúde padrão, ADR-005). O
 * provedor sai de EMAIL_PROVEDOR: trocar SMTP por SES é configuração, não código (HU30).
 */
function emailDoAmbiente(
  ambiente: AmbienteWorker,
  relogio: Clock,
  registros: RegistroDeAdaptadores[],
): ProvedorEmail {
  const registro = new RegistroDeAdaptadores(
    { padrao: { 'provedor-email': ambiente.EMAIL_PROVEDOR } },
    { relogio },
  );
  registro.registrar(
    DESCRITOR_SMTP,
    () =>
      new ProvedorEmailSmtp(
        {
          host: ambiente.SMTP_HOST,
          porta: ambiente.SMTP_PORT,
          tls: false,
          exigirStartTls: ambiente.SMTP_EXIGIR_TLS,
          remetente: ambiente.EMAIL_REMETENTE,
          ...(ambiente.SMTP_USUARIO === undefined || ambiente.SMTP_SENHA === undefined
            ? {}
            : { usuario: ambiente.SMTP_USUARIO, senha: ambiente.SMTP_SENHA }),
        },
        relogio,
      ),
  );
  registro.registrar(DESCRITOR_SES, () => {
    const { SES_SMTP_USUARIO: usuario, SES_SMTP_SENHA: senha } = ambiente;
    if (usuario === undefined || senha === undefined) {
      throw new Error('EMAIL_PROVEDOR=ses exige SES_SMTP_USUARIO e SES_SMTP_SENHA');
    }
    return criarProvedorEmailSes(
      { regiao: ambiente.SES_REGIAO, usuario, senha, remetente: ambiente.EMAIL_REMETENTE },
      relogio,
    );
  });
  registro.validar();
  registros.push(registro);
  return registro.obter('provedor-email');
}

/**
 * Entregador de webhooks pelo registro (ADR-005, ADR-023). Fora de produção aceita HTTP e rede
 * local: o receptor de teste roda na própria máquina.
 */
function entregadorDoAmbiente(
  ambiente: AmbienteWorker,
  relogio: Clock,
  registros: RegistroDeAdaptadores[],
): EntregadorWebhook {
  const registro = new RegistroDeAdaptadores(
    { padrao: { 'entregador-webhook': DESCRITOR_WEBHOOK_HTTP.id } },
    // Cada tentativa é um job: a retentativa e a espera são as da fila `integracoes`.
    { relogio, politica: { tentativas: 1 } },
  );
  registro.registrar(
    DESCRITOR_WEBHOOK_HTTP,
    () =>
      new EntregadorWebhookHttp({ permitirRedeLocal: ambiente.NODE_ENV !== 'production' }, relogio),
  );
  registro.validar();
  registros.push(registro);
  return registro.obter('entregador-webhook');
}

/**
 * Fonte de publicações pelo registro de adaptadores (resiliência, cota e saúde padrão, ADR-005).
 * O adaptador sai de CAPTURA_FONTE: trocar de fonte é configuração (HU17).
 */
function fonteDoAmbiente(
  ambiente: AmbienteWorker,
  relogio: Clock,
  registros: RegistroDeAdaptadores[],
): FontePublicacoes {
  const registro = new RegistroDeAdaptadores(
    { padrao: { 'fonte-publicacoes': ambiente.CAPTURA_FONTE } },
    { relogio },
  );
  registro.registrar(DESCRITOR_DJEN, () => new FontePublicacoesDjen({ relogio }));
  registro.validar();
  registros.push(registro);
  return registro.obter('fonte-publicacoes');
}

/** Adaptador de cada provedor escolhido (ADR-005): o registro aplica limites e telemetria. */
export function adaptadorDeIa(escolhido: ProvedorIaEscolhido, relogio: Clock) {
  switch (escolhido.tipo) {
    case 'anthropic':
      return {
        descritor: DESCRITOR_ANTHROPIC,
        criar: () => new ProvedorIaAnthropic({ chave: escolhido.chave }, relogio),
      };
    case 'openai':
      return {
        descritor: DESCRITOR_OPENAI,
        criar: () => new ProvedorIaOpenAi({ chave: escolhido.chave }, relogio),
      };
    case 'gemini':
      return {
        descritor: escolhido.plano === 'pago' ? DESCRITOR_GEMINI_PAGO : DESCRITOR_GEMINI,
        criar: () => new ProvedorIaGemini({ chave: escolhido.chave }, relogio),
      };
  }
}

/**
 * Classificador por IA (HU21) pela plataforma de IA (ADR-016) e pelo registro de adaptadores
 * (ADR-005). Sem provedor configurado, desligado: as publicações sem regra ficam "a confirmar".
 */
function iaDoAmbiente(
  ambiente: AmbienteWorker,
  banco: Banco,
  redis: Redis,
  relogio: Clock,
  registros: RegistroDeAdaptadores[],
): { classificador: ClassificadorIa; resumidor: Resumidor } | undefined {
  const escolhidos = escolherProvedoresIa(ambiente, logger);
  if (escolhidos.length === 0) return undefined;
  // Um registro por provedor (limites, telemetria e saúde de cada um); a plataforma tenta os
  // provedores na ordem de IA_PROVEDORES e cai para o seguinte se um falhar (ADR-024).
  const provedores = new Map(
    escolhidos.map((escolhido) => {
      const { descritor, criar } = adaptadorDeIa(escolhido, relogio);
      const registro = new RegistroDeAdaptadores(
        { padrao: { 'provedor-ia': descritor.id } },
        { relogio },
      );
      registro.registrar(descritor, criar);
      registro.validar();
      registros.push(registro);
      return [descritor.id, registro.obter('provedor-ia')] as const;
    }),
  );
  const plataforma = new PlataformaIa(
    configuracaoDosProvedores(configuracaoPadrao(), escolhidos),
    provedores,
    {
      // No Redis: compartilhado entre workers e preservado no reinício.
      contador: new ContadorDeUsoDeIaRedis(redis),
      relogio,
      aoAlertar: (alerta) => {
        logger.warn(alerta, 'orçamento de IA acima de 80%');
      },
    },
    {
      registro: registroDeUsoDeIa(banco, ambiente.IA_ORCAMENTO_DIARIO_USD, logger),
      relogio,
    },
  );
  // Só o nome dos padrões e o tenant: o teor da publicação não vai para o log.
  const aoDetectar = (deteccao: InstrucaoEmbutida) => {
    logger.warn(deteccao, 'instrução embutida no teor da publicação (tratada como dado)');
  };
  // Erro permanente da IA (pedido recusado, saída fora do schema): log, métrica e alerta.
  const aoFalhar = (falha: FalhaDaIa) => {
    registrarErro(
      logger,
      new Error(`IA: ${falha.motivo}`),
      `tarefa ${falha.tarefa} sem resposta válida da IA (vai para revisão manual)`,
      'ia.saida-invalida',
    );
  };
  return {
    classificador: new ClassificadorIaPlataforma(plataforma, promptsPadrao(), aoDetectar, aoFalhar),
    // Resumo (HU62): a mesma plataforma, com orçamento e métricas por tarefa.
    resumidor: new ResumidorIaPlataforma(plataforma, promptsPadrao(), aoDetectar),
  };
}

/** Arquivos do sistema (exportações LGPD) no S3 ou RustFS local, só JSON e CSV. */
function arquivosDoAmbiente(ambiente: AmbienteWorker, relogio: Clock): ArmazenamentoArquivos {
  return new ArmazenamentoS3(
    {
      bucket: ambiente.ARQUIVOS_BUCKET,
      regiao: ambiente.S3_REGION,
      ...(ambiente.S3_ENDPOINT === undefined ? {} : { endpoint: ambiente.S3_ENDPOINT }),
      ...(ambiente.S3_ENDPOINT_PUBLICO === undefined
        ? {}
        : { endpointPublico: ambiente.S3_ENDPOINT_PUBLICO }),
      ...(ambiente.S3_ACCESS_KEY_ID === undefined || ambiente.S3_SECRET_ACCESS_KEY === undefined
        ? {}
        : {
            credenciais: {
              idChave: ambiente.S3_ACCESS_KEY_ID,
              segredo: ambiente.S3_SECRET_ACCESS_KEY,
            },
          }),
      forcarPathStyle: ambiente.S3_FORCE_PATH_STYLE,
      criptografia: ambiente.S3_ENDPOINT === undefined ? 'AES256' : 'nenhuma',
      // JSON e CSV: exportação de dados (HU38); PDF e XLSX: relatórios (HU29).
      tiposPermitidos: [
        'application/json',
        'text/csv',
        'application/pdf',
        'application/vnd.openxmlformats-officedocument.spreadsheetml.sheet',
      ],
      tamanhoMaximoBytes: 100 * 1024 * 1024,
    },
    relogio,
  );
}

/**
 * Pedido de notificações no banco (HU30). Destinos pelas APIs públicas, como na API: e-mail da
 * conta (identidade) e cópias do advogado (cadastro).
 */
function notificarDoBanco(relogio: Clock, protecao: ProtecaoDeCampos): Notificar<Transacao> {
  const contas = new EmailsDosUsuariosPostgres();
  const advogados = new AdvogadosPostgres(relogio, protecao);
  return new Notificar(
    new NotificacoesPostgres(),
    new PreferenciasPostgres(),
    {
      emails: async (tx, usuarioId) => {
        const principal = await contas.emailDe(tx, usuarioId);
        const advogado = await advogados.buscarPorUsuario(tx, usuarioId);
        return {
          ...(principal === undefined ? {} : { principal }),
          copias: advogado?.estado.emailsAdicionais ?? [],
        };
      },
    },
    new SupressaoPostgres(),
    new ConsentimentosPostgres(),
    new OutboxPostgres(),
    relogio,
  );
}

/** Processadores de webhook por adaptador; o do SES só com tópico SNS configurado. */
function processadoresDoAmbiente(
  ambiente: AmbienteWorker,
  relogio: Clock,
): ReadonlyMap<string, ProcessadorDeWebhook> {
  const processadores = new Map<string, ProcessadorDeWebhook>();
  if (ambiente.SES_TOPICOS_SNS.length > 0) {
    const ses = new WebhooksSes({ topicos: ambiente.SES_TOPICOS_SNS });
    const desfechos = new RegistrarDesfechosDeEntrega(
      new NotificacoesPostgres(),
      new SupressaoPostgres(),
      new OutboxPostgres(),
      relogio,
    );
    processadores.set(
      DESCRITOR_SES.id,
      processadorDeEntregas((webhook) => ses.interpretar(webhook), desfechos),
    );
  }
  return processadores;
}

/** Composição do worker: filas, relay do outbox e consumidores de eventos (lista explícita). */
/** O processo visto pelo cálculo de prazos (cadastro + calendario), sem o cache do calendário. */
function localizadorDosPrazosNoBanco(banco: Banco, relogio: Clock) {
  return processoNoCalendario(
    new ConsultarProcesso(banco, new ProcessosPostgres(relogio)),
    new ConsultarDiasNaoUteis(banco, new EventosGlobaisPostgres(), new FeriadosLocaisPostgres()),
    new ConsultarAnosSemCalendario(banco, new EventosGlobaisPostgres()),
  );
}

@Module({})
export class WorkerModule {
  static registrar(opcoes: OpcoesWorker): DynamicModule {
    const { ambiente } = opcoes;
    // lazyConnect: só conecta quando usada; maxRetriesPerRequest null: exigência do BullMQ.
    const redis = new Redis(ambiente.REDIS_URL, { lazyConnect: true, maxRetriesPerRequest: null });
    // Sem tratador, o ioredis imprime cada falha de reconexão no console, fora do log estruturado.
    // Registra pelo logger, no máximo uma vez por minuto (a prontidão já mostra o Redis fora).
    let ultimoErroRedis = Number.NEGATIVE_INFINITY;
    redis.on('error', (erro: Error) => {
      if (performance.now() - ultimoErroRedis < 60_000) return;
      ultimoErroRedis = performance.now();
      registrarErro(logger, erro, 'conexão com o Redis indisponível', 'worker.redis');
    });
    // Pool dimensionado pela concorrência das filas (a de eventos sozinha roda 20 jobs).
    const banco = new Banco({ url: ambiente.DATABASE_URL, maxConexoes: 30 });
    // Leituras de outros módulos chamadas DENTRO da transação de um consumidor (agenda do prazo,
    // número do processo, calendário, tabela): cada uma abre a própria transação. No mesmo pool,
    // N jobs simultâneos seguravam todas as conexões esperando uma a mais, e ninguém andava
    // (piloto, 13/11/2026: PrazoSugerido na DLQ). Pool próprio: a espera sempre termina.
    const bancoDasConsultas = new Banco({ url: ambiente.DATABASE_URL, maxConexoes: 10 });
    // Chaves de dados (HU37, ADR-021): CPF, documento do cliente e segredos cifrados.
    const chaves = new ProvedorChavesLocal(ambiente.CHAVE_CIFRAGEM, ambiente.CHAVES_DE_DADOS);
    const protecao = protecaoDeCampos(chaves, ambiente.CHAVE_CIFRAGEM);
    const sistema = new BancoSistema({ url: ambiente.DATABASE_URL_SISTEMA, maxConexoes: 4 });
    const outboxPostgres = new OutboxPostgres();
    // Uma plataforma de IA para a classificação e o resumo: mesmo registro, saúde e orçamento.
    let iaCriada: { valor: ReturnType<typeof iaDoAmbiente> } | undefined;
    const iaUnica = (relogio: Clock, bancoDaIa: Banco, redisDaIa: Redis) =>
      (iaCriada ??= { valor: iaDoAmbiente(ambiente, bancoDaIa, redisDaIa, relogio, registros) })
        .valor;
    const relogioPadrao = opcoes.relogio ?? new SystemClock();
    const depsDosWebhooks = {
      unidade: banco,
      assinaturas: new AssinaturasDeWebhookPostgres(),
      entregas: new EntregasDeWebhookPostgres(),
      trilha: new TrilhaPostgres(),
      outbox: outboxPostgres,
      cifra: new CifraVersionada(chaves, ambiente.CHAVE_CIFRAGEM),
      criptografia: new CriptografiaNode(),
      relogio: relogioPadrao,
    };
    const localizadorDosPrazos = (relogio: Clock) =>
      localizadorDosPrazosNoBanco(bancoDasConsultas, relogio);
    const tokensDaCiencia = new TokensHmac(Buffer.from(ambiente.CHAVE_CIFRAGEM, 'base64'));
    const agendaDosLembretes = (relogio: Clock) =>
      new AgendaDosLembretes(
        bancoDasConsultas,
        new PrazosPostgres(),
        localizadorDosPrazos(relogio),
      );
    const numeroDoProcesso = (relogio: Clock) => {
      const processos = new ConsultarProcesso(bancoDasConsultas, new ProcessosPostgres(relogio));
      return async (processoId: Uuid) => {
        const r = await processos.executar(processoId);
        return r.ok ? r.valor.numeroCnj : undefined;
      };
    };
    const calculoDosPrazos = (relogio: Clock) =>
      new CalcularPrazoParaProcesso(
        localizadorDosPrazos(relogio),
        new ResolverPrazoAplicavel(bancoDasConsultas, new TabelaPostgres()),
      );
    const emMemoria = opcoes.outbox;
    // Registros de adaptadores criados nesta instância: a saúde deles vai para o painel (HU39).
    const registros: RegistroDeAdaptadores[] = [];
    // Um só provedor de e-mail por instância (avisos de segurança e notificações compartilham).
    let email: ProvedorEmail | undefined;
    const emailUnico = (relogio: Clock) =>
      opcoes.email ?? (email ??= emailDoAmbiente(ambiente, relogio, registros));

    const provedores: Provider[] = [
      { provide: REDIS, useValue: redis },
      { provide: BANCO, useValue: banco },
      { provide: BANCO_SISTEMA, useValue: sistema },
      { provide: BANCO_DAS_CONSULTAS, useValue: bancoDasConsultas },
      { provide: AMBIENTE, useValue: ambiente },
      { provide: RELOGIO, useValue: relogioPadrao },
      {
        provide: VERIFICADORES,
        useValue: opcoes.verificadores ?? verificadoresDoAmbiente(ambiente, banco, redis),
      },
      // Consumo no tenant do evento (pz_app) e deduplicação em evento_processado.
      { provide: UNIDADE_DE_TRABALHO, useValue: emMemoria ?? banco },
      { provide: REGISTRO_DE_PROCESSAMENTO, useValue: emMemoria ?? outboxPostgres },
      // Relay atravessa tenants: papel sistema, com motivo registrado.
      { provide: UNIDADE_DO_RELAY, useValue: emMemoria ?? sistema.unidade('relay do outbox') },
      // Limpeza diária do outbox: também atravessa tenants (sistema, motivo registrado).
      { provide: UNIDADE_DA_LIMPEZA, useValue: sistema.unidade('limpeza do outbox') },
      { provide: LIMPEZA_DO_OUTBOX, useValue: outboxPostgres },
      // Webhooks de entrada: tabela global, lida e processada como sistema.
      { provide: UNIDADE_DOS_WEBHOOKS, useValue: sistema.unidade('webhooks de entrada') },
      {
        provide: PROCESSADORES_DE_WEBHOOK,
        inject: [RELOGIO],
        useFactory: (relogio: Clock) =>
          opcoes.processadoresDeWebhook ?? processadoresDoAmbiente(ambiente, relogio),
      },
      {
        provide: FONTE_DO_RELAY,
        useValue: emMemoria === undefined ? outboxPostgres : fonteEmMemoria(emMemoria),
      },
      {
        provide: ConsultarSituacao,
        inject: [VERIFICADORES, RELOGIO],
        useFactory: (verificadores: VerificadorDeDependencia[], relogio: Clock) =>
          new ConsultarSituacao(verificadores, relogio, ambiente.VERSAO),
      },
      { provide: HistoricoEmMemoria, useValue: new HistoricoEmMemoria() },
      {
        provide: RegistrarHistoricoDeSituacao,
        inject: [HistoricoEmMemoria],
        useFactory: (historico: HistoricoEmMemoria) => new RegistrarHistoricoDeSituacao(historico),
      },
      {
        provide: FILAS_RUNTIME,
        inject: [RELOGIO],
        useFactory: (relogio: Clock) =>
          new Filas({ redis, relogio, filasAtivas: ambiente.WORKER_QUEUES }),
      },
      DespachanteDeEventos,
      ...(opcoes.filas === false ? [] : [ServicoDeFilas, RelayDoOutbox, RelayDeWebhooks]),
      RecursosDoBanco,
      // Consumidores (lista explícita, CLAUDE.md seção 6).
      ConsumidorDeSituacao,
      ConsumidorDeAvisosDeIdentidade,
      ConsumidorDeNotificacoes,
      ConsumidorDosLembretes,
      ConsumidorDaCiencia,
      ConsumidorDeAuditoria,
      ConsumidorDoCalendario,
      ConsumidorDosPrazos,
      ConsumidorDaCaptura,
      ConsumidorDaPrivacidade,
      ConsumidorDosRelatorios,
      ConsumidorDosEnvios,
      ConsumidorDasPublicacoes,
      ConsumidorDaClassificacao,
      ConsumidorDosWebhooks,
      ConsumidorDoCadastro,
      {
        // Importação de processos por CSV (HU42), na transação do consumo do evento.
        provide: ProcessarImportacaoDeProcessos,
        inject: [RELOGIO],
        useFactory: (relogio: Clock) =>
          new ProcessarImportacaoDeProcessos(
            new ProcessosPostgres(relogio),
            new ImportacoesPostgres(),
            new TrilhaPostgres(),
            new OutboxPostgres(),
            relogio,
          ),
      },
      {
        // Classificação (HU21): regras rápidas e, com chave configurada, a plataforma de IA.
        provide: ClassificarPublicacao,
        inject: [RELOGIO, BANCO, REDIS],
        useFactory: (relogio: Clock, banco: Banco, redis: Redis) => {
          const ia = opcoes.classificadorIa ?? iaUnica(relogio, banco, redis)?.classificador;
          return new ClassificarPublicacao({
            teores: new TeoresPostgres(),
            regras: new RegrasPostgres(),
            taxonomia: new TaxonomiaPostgres(),
            ...(ia === undefined ? {} : { ia }),
            classificacoes: new ClassificacoesPostgres(),
            outbox: outboxPostgres,
            relogio,
          });
        },
      },
      {
        // Resumo por IA (HU62): só com provedor de IA configurado; sem ele, não há resumo.
        provide: ResumirPublicacao,
        inject: [RELOGIO, BANCO, REDIS],
        useFactory: (relogio: Clock, banco: Banco, redis: Redis) => {
          const resumidor = opcoes.resumidorIa ?? iaUnica(relogio, banco, redis)?.resumidor;
          return new ResumirPublicacao(new TeoresPostgres(), new ResumosPostgres(), resumidor);
        },
      },
      {
        // O processo da publicação vem do cadastro, pela API pública dele (HU12, HU18).
        provide: IngerirCaptura,
        inject: [RELOGIO],
        useFactory: (relogio: Clock) => {
          const obterOuCriar = new ObterOuCriarProcesso(
            noTenantDoBanco(banco),
            new ProcessosPostgres(relogio),
            new TrilhaPostgres(),
            outboxPostgres,
            relogio,
          );
          return new IngerirCaptura(
            new PublicacoesPostgres(),
            processoPeloCadastro(obterOuCriar),
            outboxPostgres,
            relogio,
            (fonte) => `${fonte}@${ambiente.VERSAO}`,
          );
        },
      },
      {
        provide: AplicarRetencao,
        inject: [RELOGIO],
        useFactory: (relogio: Clock) =>
          new AplicarRetencao(
            sistema.unidade('privacidade: retenção de acessos e provas'),
            new OperacoesDeRetencaoPostgres(),
            new TrilhaPostgres(),
            relogio,
            {
              acessosDias: ambiente.RETENCAO_ACESSOS_DIAS,
              provasDias: ambiente.RETENCAO_PROVAS_DIAS,
            },
          ),
      },
      {
        // Atravessa tenants: papel sistema, com motivo; a função do banco faz a exclusão (HU38).
        provide: EfetivarEncerramentos,
        inject: [RELOGIO],
        useFactory: (relogio: Clock) =>
          new EfetivarEncerramentos(
            sistema.unidade('privacidade: efetivação de encerramentos vencidos'),
            new OperacoesDeEncerramentoPostgres(),
            new TrilhaPostgres(),
            opcoes.sessoes ?? new SessoesRedis(redis),
            opcoes.arquivos ?? arquivosDoAmbiente(ambiente, relogio),
            relogio,
          ),
      },
      {
        // Cada módulo exporta só as próprias tabelas; a composição junta as fontes (HU38).
        provide: GerarExportacao,
        inject: [RELOGIO],
        useFactory: (relogio: Clock) =>
          new GerarExportacao(
            new ExportacoesPostgres(),
            [
              new ExportacaoDaIdentidadePostgres(),
              new ExportacaoDoCadastroPostgres(protecao),
              new ExportacaoDosTermosPostgres(),
              new ExportacaoDasNotificacoesPostgres(),
              new ExportacaoDasPublicacoesPostgres(),
            ],
            opcoes.arquivos ?? arquivosDoAmbiente(ambiente, relogio),
            relogio,
          ),
      },
      // Webhooks de saída (HU49, ADR-023): segredo cifrado (ADR-021) e envio pelo registro.
      { provide: RegistrarEntregas, useValue: new RegistrarEntregas(depsDosWebhooks) },
      {
        provide: EntregarWebhook,
        useValue: new EntregarWebhook(
          depsDosWebhooks,
          opcoes.entregadorWebhook ?? entregadorDoAmbiente(ambiente, relogioPadrao, registros),
        ),
      },
      {
        // Relatórios (HU29): a busca da HU28, renderizadores PDF e XLSX e o armazenamento.
        provide: GerarRelatorio,
        inject: [RELOGIO],
        useFactory: (relogio: Clock) =>
          new GerarRelatorio(
            banco,
            new RelatoriosPostgres(),
            new TrilhaPostgres(),
            fonteDosRelatorios(banco, relogio, protecao, ambiente.PORTAL_URL),
            [new RenderizadorPdf(), new RenderizadorXlsx()],
            opcoes.arquivos ?? arquivosDoAmbiente(ambiente, relogio),
            relogio,
          ),
      },
      {
        // Anexos antigos dos envios manuais (PZ-362): lista e marca como sistema.
        provide: RemoverAnexosAntigos,
        inject: [RELOGIO],
        useFactory: (relogio: Clock) =>
          new RemoverAnexosAntigos(
            sistema.unidade('notificacoes: anexos antigos dos envios'),
            new EnviosPostgres(),
            opcoes.arquivos ?? arquivosDoAmbiente(ambiente, relogio),
            relogio,
          ),
      },
      {
        // Limpeza dos arquivos de relatórios vencidos (PZ-353): lista e marca como sistema.
        provide: RemoverArquivosExpirados,
        inject: [RELOGIO],
        useFactory: (relogio: Clock) =>
          new RemoverArquivosExpirados(
            sistema.unidade('relatorios: arquivos com o link vencido'),
            new RelatoriosPostgres(),
            opcoes.arquivos ?? arquivosDoAmbiente(ambiente, relogio),
            relogio,
          ),
      },
      {
        // Envio manual (HU32): anexo pelo pipeline dos relatórios; e-mail pelo módulo notificacoes.
        provide: PrepararEnvioManual,
        inject: [RELOGIO],
        useFactory: (relogio: Clock) => {
          const gerar = new GerarArquivo(
            banco,
            new RelatoriosPostgres(),
            fonteDosRelatorios(banco, relogio, protecao, ambiente.PORTAL_URL),
            [new RenderizadorPdf(), new RenderizadorXlsx()],
            relogio,
          );
          const nomes = new NomesDosUsuariosPostgres();
          return new PrepararEnvioManual({
            unidade: banco,
            arquivos: opcoes.arquivos ?? arquivosDoAmbiente(ambiente, relogio),
            gerar: (usuarioId, anexo) => gerar.executar(usuarioId, anexo),
            notificar: notificarDoBanco(relogio, protecao),
            trilha: new TrilhaPostgres(),
            nomeDoRemetente: (tx, usuarioId) => nomes.nomeDe(tx, usuarioId),
            link: (anexo) => linkDoEnvio(ambiente.PORTAL_URL, anexo),
            envios: new EnviosPostgres(),
            relogio,
          });
        },
      },
      {
        provide: ManterAssinaturas,
        inject: [RELOGIO],
        useFactory: (relogio: Clock) => new ManterAssinaturas(new AssinaturasPostgres(), relogio),
      },
      {
        // Alvos são globais: planejamento e entrega atravessam tenants (sistema, com motivo).
        provide: PlanejarCaptura,
        inject: [RELOGIO],
        useFactory: (relogio: Clock) =>
          new PlanejarCaptura(
            sistema.unidade('captura: planejamento'),
            new CapturaPostgres(),
            relogio,
            {
              diasIniciais: ambiente.CAPTURA_DIAS_INICIAIS,
              fonte: ambiente.CAPTURA_FONTE,
            },
          ),
      },
      {
        // Plano do "buscar agora" na transação do evento: o alvo é global e legível pelo tenant.
        provide: PlanejarBuscaAgora,
        inject: [RELOGIO],
        useFactory: (relogio: Clock) =>
          new PlanejarBuscaAgora(new CapturaPostgres(), relogio, {
            diasIniciais: ambiente.CAPTURA_DIAS_INICIAIS,
          }),
      },
      {
        provide: RegistrarProximaRodada,
        useValue: new RegistrarProximaRodada(
          sistema.unidade('captura: próxima rodada agendada'),
          new CapturaPostgres(),
          ambiente.CAPTURA_FONTE,
        ),
      },
      {
        provide: ExecutarCaptura,
        inject: [RELOGIO],
        useFactory: (relogio: Clock) =>
          new ExecutarCaptura(
            sistema.unidade('captura: entrega aos tenants assinantes'),
            new CapturaPostgres(),
            opcoes.fonteDePublicacoes ?? fonteDoAmbiente(ambiente, relogio, registros),
            outboxPostgres,
            relogio,
            ambiente.CAPTURA_FONTE,
            alertasDaCaptura,
            new ExecucoesPostgres(),
          ),
      },
      {
        provide: InvalidarCacheDoCalendario,
        useValue: new InvalidarCacheDoCalendario(
          opcoes.cacheDoCalendario ??
            new CacheDeDiasNaoUteisRedis(redis, (erro) => {
              registrarErro(logger, erro, 'cache do calendário indisponível', 'calendario.cache');
            }),
        ),
      },
      {
        // Recálculo dos prazos (HU16): lê o calendário direto do banco, sem o cache, para não
        // depender da ordem entre este consumidor e o que invalida o cache do mesmo evento.
        provide: RecalcularPrazosPorCalendario,
        inject: [RELOGIO],
        useFactory: (relogio: Clock) =>
          new RecalcularPrazosPorCalendario(
            banco,
            new PrazosPostgres(),
            localizadorDosPrazos(relogio),
            new TrilhaPostgres(),
            outboxPostgres,
            relogio,
          ),
      },
      {
        // Comarca corrigida (PZ-332): mesmo localizador, sem o cache do calendário.
        provide: RecalcularPrazosDoProcesso,
        inject: [RELOGIO],
        useFactory: (relogio: Clock) =>
          new RecalcularPrazosDoProcesso(
            banco,
            new PrazosPostgres(),
            localizadorDosPrazos(relogio),
            new TrilhaPostgres(),
            outboxPostgres,
            relogio,
          ),
      },
      {
        // Geração de prazos das publicações (HU24): classificação, destinatário e responsável
        // pelas APIs públicas de classificacao, publicacoes e cadastro.
        provide: GerarPrazoDaPublicacao,
        inject: [RELOGIO],
        useFactory: (relogio: Clock) => {
          const classificacoes = new ClassificacoesPostgres();
          const destinatarios = new DestinatariosPostgres();
          const advogados = new AdvogadosPostgres(relogio, protecao);
          return new GerarPrazoDaPublicacao(
            banco,
            new PrazosPostgres(),
            fontesDaGeracao(
              banco,
              classificacoes,
              destinatarios,
              advogados,
              new RamosDasClassesPostgres(),
            ),
            calculoDosPrazos(relogio),
            new CriarPrazo(
              banco,
              new PrazosPostgres(),
              new TrilhaPostgres(),
              outboxPostgres,
              relogio,
            ),
            new RessugerirPrazo(
              banco,
              new PrazosPostgres(),
              new TrilhaPostgres(),
              outboxPostgres,
              relogio,
            ),
          );
        },
      },
      {
        // Classificações em que a IA falhou: refeitas no tenant de um destinatário; a troca e o
        // PublicacaoClassificada, como sistema (a classificação é global, uma por conteúdo).
        provide: ReprocessarFalhasDaIa,
        inject: [RELOGIO, BANCO, REDIS],
        useFactory: (relogio: Clock, bancoDoTenant: Banco, redis: Redis) => {
          const ia =
            opcoes.classificadorIa ?? iaUnica(relogio, bancoDoTenant, redis)?.classificador;
          return new ReprocessarFalhasDaIa({
            sistema: sistema.unidade('classificacao: falhas da IA reprocessadas'),
            noTenant: (tenantId, trabalho) =>
              executarNoTenant(tenantId, () => bancoDoTenant.executar(trabalho)),
            classificacao: {
              teores: new TeoresPostgres(),
              regras: new RegrasPostgres(),
              taxonomia: new TaxonomiaPostgres(),
              ...(ia === undefined ? {} : { ia }),
            },
            falhas: new ClassificacoesPostgres(),
            tenantsDoConteudo: tenantsDaPublicacao(
              sistema.unidade('classificacao: tenants da publicação reprocessada'),
              new DestinatariosPostgres(),
            ),
            outbox: outboxPostgres,
            relogio,
          });
        },
      },
      // Lembretes, nova intimação e resumo diário (HU31): datas pelo motor (prazos), número do
      // processo pelo cadastro, envio pelo Notificar (HU30).
      { provide: REPOSITORIO_DE_LEMBRETES, useValue: new LembretesPostgres() },
      {
        provide: ProgramarLembretes,
        inject: [RELOGIO],
        useFactory: (relogio: Clock) =>
          new ProgramarLembretes(
            new LembretesPostgres(),
            new PreferenciasPostgres(),
            agendaDosLembretes(relogio),
            relogio,
          ),
      },
      {
        provide: CancelarLembretes,
        inject: [RELOGIO],
        useFactory: (relogio: Clock) => new CancelarLembretes(new LembretesPostgres(), relogio),
      },
      {
        provide: AvisarNovaIntimacao,
        inject: [RELOGIO],
        useFactory: (relogio: Clock) =>
          new AvisarNovaIntimacao(
            agendaDosLembretes(relogio),
            numeroDoProcesso(relogio),
            notificarDoBanco(relogio, protecao),
            ambiente.PORTAL_URL,
          ),
      },
      {
        provide: DispararLembretes,
        inject: [RELOGIO],
        useFactory: (relogio: Clock) =>
          new DispararLembretes(
            sistema.unidade('notificacoes: tenants com lembretes devidos'),
            executarNoTenant,
            banco,
            new LembretesPostgres(),
            agendaDosLembretes(relogio),
            numeroDoProcesso(relogio),
            notificarDoBanco(relogio, protecao),
            ambiente.PORTAL_URL,
            relogio,
            // Escalonamento (HU41, RF79): administradores ativos do escritório.
            {
              administradores: (tx) =>
                new UsuariosComPermissaoPostgres().listar(tx, 'usuarios:gerir'),
              nome: (tx, id) => new NomesDosUsuariosPostgres().nomeDe(tx, id),
            },
          ),
      },
      {
        // Recifra (HU37, ADR-021): lista os tenants como sistema e grava em cada um (RLS).
        provide: RecifrarCamposSensiveis,
        useValue: new RecifrarCamposSensiveis(
          sistema.unidade('cadastro: tenants com campos sensíveis para recifrar'),
          executarNoTenant,
          banco,
          new CamposSensiveisPostgres(),
          protecao,
        ),
      },
      {
        // Segredos do 2FA no mesmo job (PZ-359): a rotação alcança todos, não só quem reconfigura.
        provide: RecifrarSegredosDoSegundoFator,
        useValue: new RecifrarSegredosDoSegundoFator(
          sistema.unidade('identidade: tenants com 2FA para recifrar'),
          executarNoTenant,
          banco,
          new SegredosDoSegundoFatorPostgres(),
          new CifraVersionada(chaves, ambiente.CHAVE_CIFRAGEM),
        ),
      },
      {
        // Conferência de painel (HU36): o cadastro diz o que é devido; avisa quem confirma prazos.
        provide: LembrarConferencias,
        inject: [RELOGIO],
        useFactory: (relogio: Clock) => {
          const conferencias = new ConsultarConferencias(
            banco,
            new ConferenciasPostgres(),
            relogio,
          );
          return new LembrarConferencias(
            sistema.unidade('notificacoes: escritórios com conferência de painel'),
            (tx) => new TenantsComConferenciaPostgres().listar(tx),
            executarNoTenant,
            banco,
            () => conferencias.executar(),
            {
              usuarios: (tx) => new UsuariosComPermissaoPostgres().listar(tx, 'prazos:confirmar'),
            },
            notificarDoBanco(relogio, protecao),
            ambiente.PORTAL_URL,
            relogio,
          );
        },
      },
      {
        provide: EnviarResumosDiarios,
        inject: [RELOGIO],
        useFactory: (relogio: Clock) =>
          new EnviarResumosDiarios(
            sistema.unidade('notificacoes: escritórios para o resumo diário'),
            executarNoTenant,
            banco,
            new PreferenciasPostgres(),
            fontesDoResumo<Transacao>({
              tenants: new TenantsPostgres(),
              usuarios: new UsuariosComPermissaoPostgres(),
              prazos: new BuscarPrazos(banco, new PrazosPostgres()),
              publicacoes: new ListarPublicacoes(banco, new LeituraPostgres()),
              processos: new ConsultarProcesso(banco, new ProcessosPostgres(relogio)),
              urlDoPortal: ambiente.PORTAL_URL,
            }),
            notificarDoBanco(relogio, protecao),
            ambiente.PORTAL_URL,
            relogio,
          ),
      },
      {
        provide: RessugerirPrazosSemData,
        inject: [GerarPrazoDaPublicacao],
        useFactory: (gerar: GerarPrazoDaPublicacao<Transacao>) =>
          new RessugerirPrazosSemData(banco, new PrazosPostgres(), gerar),
      },
      {
        provide: TENANTS_COM_PRAZO_SEM_DATA,
        useValue: tenantsComPrazoSemData(
          sistema.unidade('prazos: tenants com prazo do DJEN sem data'),
          new PrazosPostgres(),
        ),
      },
      {
        provide: RECALCULAR_CLASSES_VISTAS,
        useValue: recalcularClassesVistas(
          sistema.unidade('publicacoes: classes processuais vistas'),
          new ClassesVistasPostgres(),
        ),
      },
      {
        provide: MarcarPrazosVencidos,
        inject: [RELOGIO],
        useFactory: (relogio: Clock) =>
          new MarcarPrazosVencidos(
            sistema.unidade('prazos: tenants com prazos vencidos'),
            executarNoTenant,
            {
              unidade: banco,
              prazos: new PrazosPostgres(),
              trilha: new TrilhaPostgres(),
              outbox: outboxPostgres,
              relogio,
            },
          ),
      },
      {
        provide: TENANTS_DA_PUBLICACAO,
        useValue: tenantsDaPublicacao(
          sistema.unidade('prazos: tenants que receberam a publicação'),
          new DestinatariosPostgres(),
        ),
      },
      {
        provide: TenantsAfetadosPeloCalendario,
        useValue: new TenantsAfetadosPeloCalendario(
          sistema.unidade('prazos: tenants alcançados por mudança do calendário global'),
          new PrazosPostgres(),
        ),
      },
      {
        provide: RegistrarCandidatoDeCuradoria,
        inject: [RELOGIO],
        useFactory: (relogio: Clock) =>
          new RegistrarCandidatoDeCuradoria(
            new CandidatosPostgres(),
            new TeoresPostgres(),
            relogio,
          ),
      },
      { provide: AuditarEvento, useValue: new AuditarEvento(new TrilhaPostgres()) },
      {
        provide: VerificarIntegridade,
        inject: [RELOGIO],
        useFactory: (relogio: Clock) =>
          new VerificarIntegridade(
            sistema.unidade('verificação da trilha de auditoria'),
            new CadeiaPostgres(),
            opcoes.worm ?? wormDoAmbiente(ambiente, relogio),
            sha256,
            relogio,
          ),
      },
      {
        provide: EnviarAvisosDeSeguranca,
        inject: [RELOGIO],
        useFactory: (relogio: Clock) =>
          new EnviarAvisosDeSeguranca(
            emailUnico(relogio),
            new EmailsDosUsuariosPostgres(),
            new CifraVersionada(chaves, ambiente.CHAVE_CIFRAGEM),
            ambiente.PORTAL_URL,
          ),
      },
      {
        // Convite da equipe (HU41): o link com o token vai pelo mesmo provedor de e-mail.
        provide: EnviarConvite,
        inject: [RELOGIO],
        useFactory: (relogio: Clock) =>
          new EnviarConvite(
            emailUnico(relogio),
            new DadosDosConvitesPostgres(),
            new CifraVersionada(chaves, ambiente.CHAVE_CIFRAGEM),
            ambiente.PORTAL_URL,
          ),
      },
      {
        provide: EnviarNotificacao,
        inject: [RELOGIO],
        useFactory: (relogio: Clock) => {
          const email = emailUnico(relogio);
          return new EnviarNotificacao(
            new NotificacoesPostgres(),
            {
              email: enviadorDeEmail(email),
            },
            relogio,
            // "Confirmar ciência" (HU33): o link nasce no envio; o token não fica na notificação.
            (tx, p) =>
              new EmitirLinkDeCiencia(
                new CienciaPostgres(),
                tokensDaCiencia,
                ambiente.PORTAL_URL,
                relogio,
              ).executar(tx, p),
            // Anexo do envio manual (HU32), lido do armazenamento do tenant.
            opcoes.arquivos ?? arquivosDoAmbiente(ambiente, relogio),
          );
        },
      },
      // Ciência (HU33): o prazo espelha a confirmação; entrega e cumprimento são indícios.
      {
        provide: RegistrarCienciaNoPrazo,
        useValue: new RegistrarCienciaNoPrazo(new PrazosPostgres()),
      },
      {
        provide: RegistrarIndicioDeCiencia,
        useValue: new RegistrarIndicioDeCiencia(new CienciaPostgres()),
      },
      {
        provide: AvisarSituacaoDaFonte,
        inject: [RELOGIO],
        useFactory: (relogio: Clock) =>
          new AvisarSituacaoDaFonte(
            notificarDoBanco(relogio, protecao),
            {
              // Quem administra a equipe responde pelo escritório (PZ-311).
              usuarios: (tx) => new UsuariosComPermissaoPostgres().listar(tx, 'usuarios:gerir'),
            },
            ambiente.PORTAL_URL,
          ),
      },
      {
        provide: PublicacaoDaSaudeDasIntegracoes,
        inject: [RELOGIO],
        useFactory: (relogio: Clock) =>
          new PublicacaoDaSaudeDasIntegracoes(
            new PublicarSituacaoDasIntegracoes(
              opcoes.painelDeIntegracoes ?? new PainelRedis(redis),
              relogio,
            ),
            registros,
          ),
      },
    ];
    return { module: WorkerModule, imports: [DiscoveryModule], providers: provedores };
  }
}
