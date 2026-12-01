import { Module } from '@nestjs/common';
import { APP_FILTER, APP_GUARD, APP_INTERCEPTOR } from '@nestjs/core';
import { ExtratorPdf } from '@pz/adapter-pdf';
import { ArmazenamentoS3 } from '@pz/adapter-s3';
import { DESCRITOR_SES, WebhooksSes } from '@pz/adapter-ses';
import {
  ConsultarFilas,
  ConsultarIntegracoes,
  ConsultarUsoDeIa,
  FilaDeMortosBullMq,
  PainelRedis,
  ReprocessarJobMorto,
  UsoDeIaPostgres,
} from '@pz/administracao';
import {
  ConsultarHistorico,
  HistoricoPostgres,
  sha256,
  TrilhaPostgres,
  VerificarHistorico,
  podeVerHistoricoDoPrazo,
} from '@pz/auditoria';
import { Buscar, ConsultarAgenda } from '@pz/busca';
import {
  AdicionarOab,
  AdvogadosPostgres,
  AlterarCobertura,
  AtualizarCliente,
  AtualizarPerfil,
  AtualizarProcesso,
  CadastrarAdvogado,
  CadastrarCliente,
  CadastrarProcesso,
  ClientesPostgres,
  ConsultarImportacaoDeProcessos,
  ImportacoesPostgres,
  ImportarProcessos,
  AdicionarNomeMonitorado,
  ListarNomesMonitorados,
  NomesMonitoradosPostgres,
  ObterOuCriarProcesso,
  RemoverNomeMonitorado,
  ConferenciasPostgres,
  ConsultarCliente,
  ConsultarConferencias,
  ConsultarPerfil,
  ConsultarProcesso,
  ListarAdvogadosDaEquipe,
  ContarProcessos,
  EmailsAdicionaisDosAdvogadosPostgres,
  ListarClientes,
  ListarProcessos,
  OabsParaBusca,
  ProcessosParaBusca,
  ProcessosPostgres,
  RegistrarConferencia,
  RemoverCliente,
  RemoverOab,
} from '@pz/cadastro';
import {
  AprovarEventoDoCalendario,
  CacheDeDiasNaoUteisRedis,
  CadastrarFeriadoLocal,
  ConsultarAnosSemCalendario,
  ConsultarCalendario,
  ConsultarDiasNaoUteis,
  ConsultarDiasNaoUteisDoProcesso,
  EventosGlobaisPostgres,
  FeriadosLocaisPostgres,
  ImportarCalendario,
  ProporEventoDoCalendario,
  RevogarEventoDoCalendario,
  RevogarFeriadoLocal,
} from '@pz/calendario';
import {
  BuscaAgoraPostgres,
  ConsultarPainelDaCaptura,
  ConsultarStatusDaCaptura,
  LeituraDoPainelPostgres,
  LeituraDoStatusPostgres,
  SolicitarBuscaAgora,
} from '@pz/captura';
import {
  CienciaPostgres,
  ConfirmarCiencia,
  ConsultarLinkDeCiencia,
  RegistrarVisualizacao,
  TokensHmac,
} from '@pz/ciencia';
import {
  AnalisarDocumento,
  AnalisarTexto,
  CandidatosPostgres,
  DecidirCandidato,
  ExportarCasosAceitos,
  ListarCandidatos,
  ListarRevisaoManual,
  RegrasPostgres,
  RevisaoManualPostgres,
  TaxonomiaPostgres,
  ConsultarResumo,
  CuradoriaDasRegras,
  CuradoriaDeRegrasPostgres,
  ResumosPostgres,
} from '@pz/classificacao';
import { Banco, executarNoTenant, OutboxPostgres, WebhooksPostgres } from '@pz/db';
import { CatalogoDeFerramentas } from '@pz/ia';
import {
  AtivarSegundoFator,
  Autenticar,
  AcessosPostgres,
  AceitarConvite,
  AlterarPerfisDoMembro,
  AutorizarCliente,
  RegistrarClienteDinamico,
  RegistrosDinamicosPostgres,
  CancelarConvite,
  ConvidarMembro,
  DescreverConvite,
  DesativarMembro,
  EquipePostgres,
  ListarEquipe,
  ClientesOAuthPostgres,
  CodigosRedis,
  desafioPkce,
  DescreverAutorizacao,
  DispositivosPostgres,
  EmitirTokenDeCliente,
  ListarClientesOAuth,
  RegistrarClienteOAuth,
  RevogarClienteOAuth,
  TrocarCodigoPorTokens,
  UsuariosComPermissaoPostgres,
  ListarDispositivos,
  RegistrarDispositivo,
  RenovacoesRedis,
  RenovarTokens,
  RevogarDispositivo,
  noTenantDoBanco,
  PublicadorOutbox,
  RedefinicoesRedis,
  RedefinirSenha,
  RegistrarCredencial,
  SolicitarRedefinicaoDeSenha,
  ConfigurarSegundoFator,
  ConsultarAcessos,
  ConsultarPermissoes,
  CredenciaisPostgres,
  AlterarAssinatura,
  DetalharTenant,
  EncerrarImpersonacao,
  IniciarImpersonacao,
  ListarTenants,
  ReativarTenant,
  SuspenderTenant,
  TenantsPostgres,
  PerfisPostgres,
  ElevarSessao,
  EmailsDoEscritorioPostgres,
  EmailsDosUsuariosPostgres,
  NomesDosUsuariosPostgres,
  EncerrarSessao,
  ProtecaoDeAcesso,
  GeradorDeTokensSeguro,
  HasherArgon2,
  ContasPostgres,
  CriarConta,
  SolicitarVerificacaoDeEmail,
  VerificacaoDeEmailPostgres,
  VerificarEmail,
  SegredosTotp,
  SegundoFatorPostgres,
  SessoesRedis,
  TentativasRedis,
  ValidarSessao,
  VerificarSegundoFator,
} from '@pz/identidade';
import { CifraVersionada, protecaoDeCampos, ProvedorChavesLocal } from '@pz/integracoes';
import { SystemClock } from '@pz/kernel';
import {
  AlterarPreferencias,
  ConcederConsentimento,
  ConsentimentosPostgres,
  ConsultarAvisosDeEntrega,
  ConsultarPreferencias,
  DesativarDestinoPush,
  DestinosPushPostgres,
  EnviosPostgres,
  ListarConsentimentos,
  ListarEnviosRecentes,
  ListarSupressoes,
  NotificacoesPostgres,
  PreferenciasPostgres,
  RegistrarDestinoPush,
  RevogarConsentimento,
  SolicitarEnvioManual,
  SupressaoPostgres,
} from '@pz/notificacoes';
import { criarLogger, registrarErro } from '@pz/observability';
import {
  AgendarCompromisso,
  AjustarPrazo,
  AprovarRamoDaClasse,
  AprovarVersaoDaTabela,
  ListarRamosDasClasses,
  ProporRamoDaClasse,
  RamosDasClassesPostgres,
  CancelarCompromisso,
  CompromissosPostgres,
  ListarCompromissos,
  CadastrarPrazoManual,
  CriarPrazo,
  CadastrarTipoDeAto,
  CalcularPrazoParaProcesso,
  CancelarPrazo,
  DelegarPrazo,
  ConfirmarPrazo,
  ConsultarPrazo,
  ConsultarTabelaDePrazos,
  CumprirPrazo,
  ImportarTabelaDePrazos,
  LinkDoDocumento,
  BuscarPrazos,
  ListarPrazos,
  PainelDosPrazos,
  PrazosPostgres,
  ProporVersaoDaTabela,
  ResolverPrazoAplicavel,
  TabelaPostgres,
  TiposDeAtoPostgres,
} from '@pz/prazos';
import {
  CancelarEncerramento,
  ConsultarEncerramento,
  ConsultarExportacao,
  EncerramentosPostgres,
  ExportacoesPostgres,
  SolicitarEncerramento,
  SolicitarExportacao,
} from '@pz/privacidade';
import {
  ClassesVistasPostgres,
  ConferirPublicacao,
  ConsultarPublicacao,
  LeituraPostgres,
  PublicacoesPostgres,
  BuscarPublicacoes,
  ContarPublicacoesNovas,
  ListarPublicacoes,
  MarcarComoLida,
} from '@pz/publicacoes';
import {
  ConsultarRelatorios,
  ConsultarFeedDaAgenda,
  CriarFeedDaAgenda,
  FeedsPostgres,
  GerarAgendaIcs,
  LerFeedDaAgenda,
  RevogarFeedDaAgenda,
  tokensDoFeed,
  RelatoriosPostgres,
  SolicitarRelatorio,
  type FonteDaAgenda,
  type HistoricoVisivel,
  type RepositorioDeFeeds,
  type RepositorioDeRelatorios,
} from '@pz/relatorios';
import { ConsultarSituacao, VerificadorHttp, VerificadorTcp } from '@pz/saude';
import {
  AceitarDocumento,
  AceitesPostgres,
  ConsultarDocumentosVigentes,
  ConsultarTermosPendentes,
  DocumentosPostgres,
  ListarAceites,
  ListarVersoesDosDocumentos,
  PublicarDocumentoLegal,
} from '@pz/termos';
import {
  AssinaturasDeWebhookPostgres,
  CriptografiaNode,
  DesativarAssinatura,
  EntregasDeWebhookPostgres,
  ListarAssinaturas,
  ListarEntregas,
  ReenviarEntrega,
  RegistrarAssinatura,
  TestarAssinatura,
} from '@pz/webhooks';
import { Redis } from 'ioredis';

import { AdminController } from './admin/admin.controller.js';
import { CuradoriaDaClassificacaoController } from './admin/curadoria.controller.js';
import { RegrasDaClassificacaoController } from './admin/regras.controller.js';
import { catalogoDeFerramentas } from './assistente/catalogo.js';
import { FerramentasDeIaController } from './assistente/ferramentas.controller.js';
import { HistoricoController } from './auditoria/historico.controller.js';
import { AuthController } from './auth/auth.controller.js';
import { ContextoDoUsuario } from './auth/contexto-do-usuario.js';
import { AgendaController } from './busca/agenda.controller.js';
import { BuscaController } from './busca/busca.controller.js';
import { CadastroController } from './cadastro/cadastro.controller.js';
import { ConferenciasController } from './cadastro/conferencias.controller.js';
import { ProcessosController } from './cadastro/processos.controller.js';
import { CalendarioController } from './calendario/calendario.controller.js';
import { CapturaController } from './captura/captura.controller.js';
import { PainelDaCapturaController } from './captura/painel.controller.js';
import { CienciaController } from './ciencia/ciencia.controller.js';
import { classificadorIaDoAmbiente } from './classificacao/ia.js';
import { EquipeController } from './equipe/equipe.controller.js';
import {
  AMBIENTE,
  HISTORICO_DO_PRAZO,
  CAIXA_DE_WEBHOOKS,
  FILAS_DO_PAINEL,
  JANELA_DE_REQUISICOES,
  RECEPTORES_DE_WEBHOOK,
  RELOGIO,
  RESPONSAVEIS_DA_EQUIPE,
  RESUMO_DA_PUBLICACAO,
  VERIFICADORES,
} from './fichas.js';
import { GuardaDeAcesso } from './http/acesso.js';
import { GuardaDeLimite, JanelaRedis, LimiteDoTenant } from './http/limite.js';
import { FiltroDeProblemas } from './http/problemas.js';
import {
  GuardaDeVersaoDoCliente,
  VERSOES_MINIMAS,
  versoesMinimasDoBanco,
} from './http/versao-do-cliente.js';
import { IntegracoesController } from './integracoes/integracoes.controller.js';
import { WebhooksDeSaidaController } from './integracoes/webhooks-de-saida.controller.js';
import { EnviosController } from './notificacoes/envios.controller.js';
import { NotificacoesController } from './notificacoes/notificacoes.controller.js';
import { recursoDoEnvioExiste } from './notificacoes/recurso-do-envio.js';
import { OpenApiController } from './openapi.controller.js';
import { AssistenteController, CompromissosController } from './prazos/compromissos.controller.js';
import { DashboardController } from './prazos/dashboard.controller.js';
import { historicoDoPrazo } from './prazos/historico.js';
import { AtosDaTaxonomiaController, PrazosController } from './prazos/prazos.controller.js';
import { processoNoCalendario, processosDoCliente } from './prazos/processo.js';
import { RamosDasClassesController } from './prazos/ramos-das-classes.controller.js';
import { TabelaPrazosController } from './prazos/tabela-prazos.controller.js';
import { PrivacidadeController } from './privacidade/privacidade.controller.js';
import { PublicacoesController } from './publicacoes/publicacoes.controller.js';
import { AgendaPessoalController } from './relatorios/agenda.controller.js';
import { fonteDaAgenda } from './relatorios/agenda.js';
import { RelatoriosController } from './relatorios/relatorios.controller.js';
import { SaudeController, SondasController } from './saude/saude.controller.js';
import { DocumentosLegaisController, TermosController } from './termos/termos.controller.js';
import { WebhooksController } from './webhooks/webhooks.controller.js';

import type { AmbienteApi } from './ambiente.js';
import type { ResponsaveisDaEquipe, ResumoDaPublicacaoPorConteudo } from './fichas.js';
import type { JanelaDeRequisicoes } from './http/limite.js';
import type { VersoesMinimas } from './http/versao-do-cliente.js';
import type { FontesDoHistorico } from './prazos/historico.js';
import type { CaixaDeWebhooks } from './webhooks/webhooks.controller.js';
import type { DynamicModule, Provider, Type } from '@nestjs/common';
import type {
  ArmazemDoPainel,
  ContadorDeFilas,
  ConsultaDeUsoDeIa,
  DependenciasDoReprocessamento,
} from '@pz/administracao';
import type { NoTenantDoHistorico, RepositorioDoHistorico, TrilhaDeAuditoria } from '@pz/auditoria';
import type {
  CriadorDeConta,
  PreparadorDeVerificacao,
  RepositorioDeAdvogados,
  RepositorioDeClientes,
  RepositorioDeConferencias,
  RepositorioDeImportacoes,
  RepositorioDeNomesMonitorados,
  RepositorioDeProcessos,
  UnidadeNoTenant,
} from '@pz/cadastro';
import type {
  CacheDeDiasNaoUteis,
  RepositorioDeEventosGlobais,
  RepositorioDeFeriadosLocais,
} from '@pz/calendario';
import type { LeituraDoPainel, LeituraDoStatus, RepositorioDaBuscaAgora } from '@pz/captura';
import type { ClassificadorIa, ConsultaDaRevisaoManual } from '@pz/classificacao';
import type { Transacao } from '@pz/db';
import type {
  Email,
  DependenciasDaImpersonacao,
  RepositorioDeTenantsAdministrados,
  ArmazemDeCodigos,
  ArmazemDeRenovacoes,
  DependenciasDaEquipe,
  HasherDeSenha,
  RepositorioDeClientesOAuth,
  RepositorioDeRegistrosDinamicos,
  RepositorioDeDispositivos,
  ArmazemDeRedefinicoes,
  PublicadorDeEventos,
  ArmazemDeSessoes,
  ControleDeTentativas,
  RegistroDeAcessos,
  RepositorioDeCredenciais,
  RepositorioDePerfis,
  RepositorioDeSegundoFator,
} from '@pz/identidade';
import type { ReceptorWebhook, ArmazenamentoArquivos } from '@pz/integracoes';
import type { Clock, Outbox, UnidadeDeTrabalho, Uuid } from '@pz/kernel';
import type {
  ConsultaDeSupressoes,
  DestinosDoUsuario,
  EmailsDoEscritorio,
  ListaDeSupressao,
  RecursoDoEnvioExiste,
  RepositorioDeConsentimentos,
  RepositorioDeDestinosPush,
  RepositorioDeEnvios,
  RepositorioDeNotificacoes,
} from '@pz/notificacoes';
import type {
  ClassesVistas,
  RepositorioDaTabela,
  RepositorioDeTiposDeAto,
  RepositorioDosRamosDasClasses,
} from '@pz/prazos';
import type { RepositorioDeEncerramentos, RepositorioDeExportacoes } from '@pz/privacidade';
import type {
  ObterOuCriarProcessoNoTenant,
  RepositorioDeLeitura,
  RepositorioDePublicacoes,
} from '@pz/publicacoes';
import type { VerificadorDeDependencia } from '@pz/saude';
import type {
  RepositorioDeAceites,
  RepositorioDeDocumentos,
  UnidadeNoTenant as UnidadeNoTenantDosTermos,
} from '@pz/termos';
import type { CifraDoSegredo, DependenciasDosWebhooks } from '@pz/webhooks';
import type { Queue } from 'bullmq';

export interface OpcoesApi {
  readonly ambiente: AmbienteApi;
  /** Substituições para testes (ex.: relógio fixo, verificadores falsos). */
  readonly relogio?: Clock;
  readonly verificadores?: readonly VerificadorDeDependencia[];
  readonly controllersExtras?: readonly Type[];
  readonly caixaDeWebhooks?: CaixaDeWebhooks;
  /** Receptores por ID do adaptador; cada adaptador com webhook entra aqui (HU30 em diante). */
  readonly receptoresDeWebhook?: ReadonlyMap<string, ReceptorWebhook>;
  /** Credenciais e sessões em memória nos testes (sem PostgreSQL e Redis). */
  readonly identidade?: {
    readonly credenciais: RepositorioDeCredenciais;
    readonly sessoes: ArmazemDeSessoes;
    readonly segundoFator: RepositorioDeSegundoFator;
    readonly tentativas: ControleDeTentativas;
    readonly acessos: RegistroDeAcessos;
    readonly publicador?: PublicadorDeEventos;
    readonly redefinicoes?: ArmazemDeRedefinicoes;
    readonly verificacoesDeEmail?: ArmazemDeRedefinicoes;
    readonly dispositivos?: RepositorioDeDispositivos;
    readonly clientesOAuth?: RepositorioDeClientesOAuth;
    /** Registros dinâmicos de clientes OAuth (HU60). */
    readonly registrosOAuth?: RepositorioDeRegistrosDinamicos;
    readonly codigosOAuth?: ArmazemDeCodigos;
    /** Testes: equipe sem banco (HU41). */
    readonly equipe?: Pick<
      DependenciasDaEquipe<unknown>,
      'unidade' | 'equipe' | 'trilha' | 'outbox'
    >;
    readonly renovacoes?: ArmazemDeRenovacoes;
    readonly perfis?: RepositorioDePerfis;
    /** Banco, tenants e trilha da impersonação (o resto vem da composição). */
    readonly impersonacao?: Pick<
      DependenciasDaImpersonacao<unknown>,
      'unidade' | 'tenants' | 'trilha'
    >;
    /** Tenants da administração da plataforma (HU39); nos testes, em memória. */
    readonly tenantsAdministrados?: RepositorioDeTenantsAdministrados<unknown>;
  };
  readonly janelaDeRequisicoes?: JanelaDeRequisicoes;
  /** DLQ, banco e trilha do reprocessamento e filas do painel nos testes (sem Redis). */
  /** Calendário forense (HU13); nos testes, repositórios em memória. */
  readonly calendario?: DependenciasDoCalendario;
  /** Testes: webhooks de saída sem banco (HU49). */
  readonly webhooks?: Pick<
    DependenciasDosWebhooks<unknown>,
    'unidade' | 'assinaturas' | 'entregas' | 'trilha' | 'outbox'
  >;
  /** Tabela de prazos (HU15); nos testes, repositórios em memória. */
  readonly tabelaDePrazos?: DependenciasDaTabelaDePrazos;
  /** Testes: membros que podem receber prazos (HU41), sem banco. */
  readonly responsaveisDaEquipe?: ResponsaveisDaEquipe;
  /** Testes: IA do cadastro assistido (PZ-337); `null` desliga sem ler o ambiente. */
  readonly ia?: ClassificadorIa | null;
  /** Testes: versão mínima dos apps (HU63) sem banco. */
  readonly versoesMinimas?: VersoesMinimas;
  /** Testes: resumo da publicação sem banco (HU62). */
  readonly resumoDaPublicacao?: ResumoDaPublicacaoPorConteudo;
  /** Testes: agenda (HU50) sem banco. */
  readonly agenda?: {
    readonly feeds: RepositorioDeFeeds<unknown>;
    readonly fonte: FonteDaAgenda;
    readonly unidade: UnidadeDeTrabalho<unknown>;
    readonly trilha: TrilhaDeAuditoria<unknown>;
  };
  /** Testes: curadoria das regras rápidas sem banco (PZ-313). */
  readonly curadoriaDeRegras?: CuradoriaDasRegras<unknown>;
  /** Testes: catálogo de ferramentas de IA sem banco (HU60). */
  readonly catalogoDeFerramentas?: CatalogoDeFerramentas;
  /** Status da captura (HU19); nos testes, leitura em memória. */
  readonly statusDaCaptura?: {
    readonly unidade: UnidadeDeTrabalho<unknown>;
    readonly leitura: LeituraDoStatus<unknown>;
    readonly busca?: RepositorioDaBuscaAgora<unknown>;
    readonly painel?: LeituraDoPainel<unknown>;
    readonly trilha?: TrilhaDeAuditoria<unknown>;
    readonly outbox?: Outbox<unknown>;
  };
  /** Leitura das publicações (HU18); nos testes, repositório em memória. */
  readonly publicacoes?: DependenciasDasPublicacoes;
  /** Exportação de dados (HU38); nos testes, repositório e armazenamento em memória. */
  readonly privacidade?: DependenciasDaPrivacidade;
  /** Relatórios (HU29); nos testes, repositório em memória. */
  readonly relatorios?: DependenciasDosRelatorios;
  /** Histórico do prazo (HU35); nos testes, portas em memória. */
  readonly historico?: DependenciasDoHistorico;
  /** Envio manual por e-mail (HU32); nos testes, portas em memória. */
  readonly envios?: DependenciasDosEnvios;
  /** Termos e aceite versionado (HU38); nos testes, repositórios em memória. */
  readonly termos?: DependenciasDosTermos;
  /** Cadastro do advogado (HU11); nos testes, repositórios em memória. */
  readonly cadastro?: (relogio: Clock) => DependenciasDoCadastro;
  /** Avisos de entrega do portal (HU30); nos testes, repositórios em memória. */
  readonly notificacoes?: (relogio: Clock) => DependenciasDeNotificacoes;
  readonly filas?: {
    readonly reprocessamento: DependenciasDoReprocessamento<unknown>;
    readonly painel: readonly Queue[];
    /** Painel do administrador (HU39): saúde das integrações e contagem das filas. */
    readonly integracoes: ArmazemDoPainel;
    readonly contador: ContadorDeFilas;
  };
  /** Rejeições de e-mail para o administrador (HU39); nos testes, em memória. */
  readonly supressoes?: {
    readonly unidade: UnidadeDeTrabalho<unknown>;
    readonly consulta: ConsultaDeSupressoes<unknown>;
  };
  /** Fila de revisão manual da classificação (HU21); nos testes, em memória. */
  readonly revisaoManual?: {
    readonly unidade: UnidadeDeTrabalho<unknown>;
    readonly consulta: ConsultaDaRevisaoManual<unknown>;
  };
  /** Uso de IA para o painel do administrador (HU21); nos testes, em memória. */
  readonly usoDeIa?: {
    readonly unidade: UnidadeDeTrabalho<unknown>;
    readonly consulta: ConsultaDeUsoDeIa<unknown>;
  };
}

/** Dependências que /health/ready e /v1/saude conferem (ADR-010). */
function verificadoresDoAmbiente(ambiente: AmbienteApi): VerificadorDeDependencia[] {
  return [
    new VerificadorTcp('banco', ambiente.DATABASE_URL),
    new VerificadorTcp('redis', ambiente.REDIS_URL),
    ...(ambiente.S3_ENDPOINT === undefined
      ? []
      : [new VerificadorHttp('armazenamento', ambiente.S3_ENDPOINT)]),
  ];
}

const logger = criarLogger('api');

/** Conexões da api (PostgreSQL como pz_app e Redis), fechadas no desligamento. */
class RecursosDaApi {
  readonly banco: Banco;
  readonly redis: Redis;
  #ultimoErroRedis = Number.NEGATIVE_INFINITY;

  constructor(ambiente: AmbienteApi) {
    this.banco = new Banco({ url: ambiente.DATABASE_URL });
    this.redis = new Redis(ambiente.REDIS_URL, { lazyConnect: true, maxRetriesPerRequest: 3 });
    // Sem tratador, o ioredis imprime cada falha de reconexão fora do log estruturado.
    this.redis.on('error', (erro: Error) => {
      if (performance.now() - this.#ultimoErroRedis < 60_000) return;
      this.#ultimoErroRedis = performance.now();
      registrarErro(logger, erro, 'conexão com o Redis indisponível', 'api.redis');
    });
  }

  async onApplicationShutdown(): Promise<void> {
    this.redis.disconnect();
    await this.banco.encerrar();
  }
}

/**
 * Composição da api/** DLQs no Redis e reprocessamento auditado no PostgreSQL (HU07). */
function filasDoAmbiente(recursos: RecursosDaApi): NonNullable<OpcoesApi['filas']> {
  const mortos = new FilaDeMortosBullMq(recursos.redis);
  const reprocessamento = {
    filaDeMortos: mortos,
    unidade: recursos.banco,
    trilha: new TrilhaPostgres(),
  };
  return {
    reprocessamento,
    painel: mortos.todas(),
    integracoes: new PainelRedis(recursos.redis),
    contador: mortos,
  };
}

interface DependenciasDoCalendario {
  readonly unidade: UnidadeDeTrabalho<unknown>;
  readonly globais: RepositorioDeEventosGlobais<unknown>;
  readonly locais: RepositorioDeFeriadosLocais<unknown>;
  readonly trilha: TrilhaDeAuditoria<unknown>;
  readonly outbox: Outbox<unknown>;
  /** Ausente: sem cache (testes). */
  readonly cache?: CacheDeDiasNaoUteis;
}

interface DependenciasDaTabelaDePrazos {
  readonly unidade: UnidadeDeTrabalho<unknown>;
  readonly tipos: RepositorioDeTiposDeAto<unknown>;
  readonly tabela: RepositorioDaTabela<unknown>;
  readonly trilha: TrilhaDeAuditoria<unknown>;
  readonly outbox: Outbox<unknown>;
  /** Ramo pela classe processual; nos testes, em memória. */
  readonly ramos?: RepositorioDosRamosDasClasses<unknown>;
  readonly classesVistas?: ClassesVistas<unknown>;
}

interface DependenciasDasPublicacoes {
  readonly unidade: UnidadeDeTrabalho<unknown>;
  readonly leitura: RepositorioDeLeitura<unknown>;
  readonly trilha: TrilhaDeAuditoria<unknown>;
  /** Conferência das capturadas pelo nome (HU42): destinatários, processo e outbox. */
  readonly conferencia: (relogio: Clock) => {
    readonly publicacoes: RepositorioDePublicacoes<unknown>;
    readonly obterProcesso: ObterOuCriarProcessoNoTenant;
    readonly outbox: Outbox<unknown>;
  };
}

/** Leitura das publicações do escritório (HU18). */
function provedoresDasPublicacoes(d: DependenciasDasPublicacoes): Provider[] {
  return [
    { provide: ListarPublicacoes, useValue: new ListarPublicacoes(d.unidade, d.leitura) },
    { provide: ContarPublicacoesNovas, useValue: new ContarPublicacoesNovas(d.unidade, d.leitura) },
    { provide: BuscarPublicacoes, useValue: new BuscarPublicacoes(d.unidade, d.leitura) },
    { provide: ConsultarPublicacao, useValue: new ConsultarPublicacao(d.unidade, d.leitura) },
    {
      provide: MarcarComoLida,
      inject: [RELOGIO],
      useFactory: (r: Clock) => new MarcarComoLida(d.unidade, d.leitura, d.trilha, r),
    },
    {
      provide: ConferirPublicacao,
      inject: [RELOGIO],
      useFactory: (r: Clock) => {
        const c = d.conferencia(r);
        return new ConferirPublicacao(
          d.unidade,
          d.leitura,
          c.publicacoes,
          c.obterProcesso,
          d.trilha,
          c.outbox,
          r,
        );
      },
    },
  ];
}

interface DependenciasDaPrivacidade {
  readonly unidade: UnidadeDeTrabalho<unknown>;
  readonly exportacoes: RepositorioDeExportacoes<unknown>;
  readonly trilha: TrilhaDeAuditoria<unknown>;
  readonly outbox: Outbox<unknown>;
  readonly armazenamento: ArmazenamentoArquivos;
  readonly encerramentos: RepositorioDeEncerramentos<unknown>;
}

interface DependenciasDosRelatorios {
  readonly unidade: UnidadeDeTrabalho<unknown>;
  readonly relatorios: RepositorioDeRelatorios<unknown>;
  readonly trilha: TrilhaDeAuditoria<unknown>;
  readonly outbox: Outbox<unknown>;
  readonly armazenamento: ArmazenamentoArquivos;
  /** Escopo do histórico (HU41, RF88); sem ele (testes), todos veem. */
  readonly historicoVisivel?: HistoricoVisivel;
}

/** Relatórios (HU29): pedido e consulta na API; a geração é do worker (fila relatorios). */
function provedoresDosRelatorios(d: DependenciasDosRelatorios): Provider[] {
  return [
    {
      provide: SolicitarRelatorio,
      inject: [RELOGIO],
      useFactory: (r: Clock) =>
        new SolicitarRelatorio(
          d.unidade,
          d.relatorios,
          d.trilha,
          d.outbox,
          r,
          ...(d.historicoVisivel === undefined ? [] : [d.historicoVisivel]),
        ),
    },
    {
      provide: ConsultarRelatorios,
      inject: [RELOGIO],
      useFactory: (r: Clock) =>
        new ConsultarRelatorios(d.unidade, d.relatorios, d.armazenamento, r),
    },
  ];
}

interface DependenciasDoHistorico {
  readonly noTenant: NoTenantDoHistorico;
  readonly unidade: UnidadeDeTrabalho<unknown>;
  readonly repositorio: RepositorioDoHistorico<unknown>;
  readonly fontes: Omit<FontesDoHistorico, 'eventos'>;
}

/** Histórico do prazo e verificação pública do PDF (HU35); leitura na API, PDF no worker. */
function provedoresDoHistorico(d: DependenciasDoHistorico): Provider[] {
  const consultar = new ConsultarHistorico(d.unidade, d.repositorio);
  return [
    {
      provide: HISTORICO_DO_PRAZO,
      useValue: historicoDoPrazo({
        ...d.fontes,
        eventos: (tenantId, alvos) => consultar.executar(tenantId, alvos),
      }),
    },
    {
      provide: VerificarHistorico,
      useValue: new VerificarHistorico(d.noTenant, d.unidade, d.repositorio, sha256),
    },
  ];
}

interface DependenciasDosEnvios {
  readonly unidade: UnidadeDeTrabalho<unknown>;
  readonly emails: EmailsDoEscritorio<unknown>;
  readonly existe: RecursoDoEnvioExiste<unknown>;
  readonly trilha: TrilhaDeAuditoria<unknown>;
  readonly outbox: Outbox<unknown>;
  readonly envios: RepositorioDeEnvios<unknown>;
}

/**
 * Internos do envio manual: contas do escritório (identidade) e e-mails adicionais dos advogados
 * (cadastro, PZ-361). Composição aqui: um módulo não lê a tabela do outro.
 */
function emailsInternos(...fontes: EmailsDoEscritorio<unknown>[]): EmailsDoEscritorio<unknown> {
  return {
    internos: async (tx, emails) =>
      new Set(
        (await Promise.all(fontes.map((f) => f.internos(tx, emails)))).flatMap((s) => [...s]),
      ),
  };
}

/** Envio manual por e-mail (HU32): pedido na API; anexo e envio no worker. */
function provedoresDosEnvios(d: DependenciasDosEnvios): Provider[] {
  return [
    {
      provide: SolicitarEnvioManual,
      inject: [RELOGIO],
      useFactory: (r: Clock) =>
        new SolicitarEnvioManual(d.unidade, d.emails, d.existe, d.trilha, d.outbox, r, d.envios),
    },
    // Situação dos envios de quem está na sessão (PZ-361).
    { provide: ListarEnviosRecentes, useValue: new ListarEnviosRecentes(d.unidade, d.envios) },
  ];
}

/** Histórico no banco: cada leitura no tenant da sessão (RLS). */
function historicoDoBanco(banco: Banco): DependenciasDoHistorico {
  const prazos = new PrazosPostgres();
  const notificacoes = new NotificacoesPostgres();
  const nomes = new NomesDosUsuariosPostgres();
  return {
    noTenant: (tenantId, trabalho) => noTenantDoBanco(tenantId as Uuid, trabalho),
    unidade: banco,
    repositorio: new HistoricoPostgres(),
    fontes: {
      responsavelDoPrazo: async (id) => {
        const prazo = await banco.executar((tx) => prazos.buscar(tx, id));
        return prazo === undefined ? undefined : { responsavelId: prazo.estado.responsavelId };
      },
      notificacoesDoPrazo: (id) => banco.executar((tx) => notificacoes.idsDoPrazo(tx, id)),
      nomes: (ids) =>
        banco.executar(async (tx) => {
          const pares = await Promise.all(
            ids.map(async (id) => [id, await nomes.nomeDe(tx, id as Uuid)] as const),
          );
          return new Map(pares.flatMap(([id, nome]) => (nome === undefined ? [] : [[id, nome]])));
        }),
    },
  };
}

/** Exportação de dados (HU38): pedido e consulta na API; a geração é do worker. */
function provedoresDaPrivacidade(d: DependenciasDaPrivacidade): Provider[] {
  return [
    {
      provide: SolicitarExportacao,
      inject: [RELOGIO],
      useFactory: (r: Clock) =>
        new SolicitarExportacao(d.unidade, d.exportacoes, d.trilha, d.outbox, r),
    },
    {
      provide: ConsultarExportacao,
      inject: [RELOGIO],
      useFactory: (r: Clock) =>
        new ConsultarExportacao(d.unidade, d.exportacoes, d.armazenamento, r),
    },
    {
      provide: SolicitarEncerramento,
      inject: [RELOGIO],
      useFactory: (r: Clock) => new SolicitarEncerramento(d.unidade, d.encerramentos, d.trilha, r),
    },
    {
      provide: CancelarEncerramento,
      inject: [RELOGIO],
      useFactory: (r: Clock) => new CancelarEncerramento(d.unidade, d.encerramentos, d.trilha, r),
    },
    {
      provide: ConsultarEncerramento,
      inject: [RELOGIO],
      useFactory: (r: Clock) => new ConsultarEncerramento(d.unidade, d.encerramentos, r),
    },
  ];
}

/** Arquivos do sistema (exportações LGPD) no S3 ou RustFS local, só JSON e CSV. */
function arquivosDoAmbiente(ambiente: AmbienteApi): ArmazenamentoArquivos {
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
      tiposPermitidos: ['application/json', 'text/csv', 'application/pdf'],
      tamanhoMaximoBytes: 100 * 1024 * 1024,
    },
    new SystemClock(),
  );
}

interface DependenciasDosTermos {
  /** Tenant técnico das leituras públicas (TENANT_PLATAFORMA_ID). */
  readonly tenantPlataforma?: string;
  readonly noTenant: UnidadeNoTenantDosTermos<unknown>;
  readonly documentos: RepositorioDeDocumentos<unknown>;
  readonly aceites: RepositorioDeAceites<unknown>;
  readonly trilha: TrilhaDeAuditoria<unknown>;
}

/** Casos de uso dos termos (HU38): o guarda consulta as pendências a cada requisição. */
function provedoresDosTermos(d: DependenciasDosTermos): Provider[] {
  return [
    {
      provide: ConsultarTermosPendentes,
      useValue: new ConsultarTermosPendentes(d.noTenant, d.documentos, d.aceites),
    },
    { provide: ListarAceites, useValue: new ListarAceites(d.noTenant, d.aceites) },
    {
      provide: ConsultarDocumentosVigentes,
      inject: [RELOGIO, AMBIENTE],
      useFactory: (r: Clock, ambiente: AmbienteApi) =>
        new ConsultarDocumentosVigentes(
          d.noTenant,
          d.documentos,
          r,
          (d.tenantPlataforma ?? ambiente.TENANT_PLATAFORMA_ID) as Uuid,
        ),
    },
    {
      provide: AceitarDocumento,
      inject: [RELOGIO],
      useFactory: (r: Clock) =>
        new AceitarDocumento(d.noTenant, d.documentos, d.aceites, d.trilha, r),
    },
    {
      provide: PublicarDocumentoLegal,
      inject: [RELOGIO],
      useFactory: (r: Clock) => new PublicarDocumentoLegal(d.noTenant, d.documentos, d.trilha, r),
    },
    {
      provide: ListarVersoesDosDocumentos,
      inject: [RELOGIO],
      useFactory: (r: Clock) => new ListarVersoesDosDocumentos(d.noTenant, d.documentos, r),
    },
  ];
}

/** Casos de uso da tabela de prazos (HU15). */
function provedoresDaTabelaDePrazos(d: DependenciasDaTabelaDePrazos): Provider[] {
  const ramos = d.ramos ?? new RamosDasClassesPostgres();
  return [
    {
      provide: CadastrarTipoDeAto,
      useValue: new CadastrarTipoDeAto(d.unidade, d.tipos, d.trilha),
    },
    {
      provide: ProporVersaoDaTabela,
      inject: [RELOGIO],
      useFactory: (r: Clock) => new ProporVersaoDaTabela(d.unidade, d.tipos, d.tabela, d.trilha, r),
    },
    {
      provide: ImportarTabelaDePrazos,
      inject: [RELOGIO],
      useFactory: (r: Clock) =>
        new ImportarTabelaDePrazos(d.unidade, d.tipos, d.tabela, d.trilha, r),
    },
    {
      provide: AprovarVersaoDaTabela,
      inject: [RELOGIO],
      useFactory: (r: Clock) =>
        new AprovarVersaoDaTabela(d.unidade, d.tabela, d.trilha, d.outbox, r),
    },
    {
      provide: ConsultarTabelaDePrazos,
      inject: [RELOGIO],
      useFactory: (r: Clock) => new ConsultarTabelaDePrazos(d.unidade, d.tipos, d.tabela, r),
    },
    {
      provide: ListarRamosDasClasses,
      useValue: new ListarRamosDasClasses(
        d.unidade,
        ramos,
        d.classesVistas ?? new ClassesVistasPostgres(),
      ),
    },
    {
      provide: ProporRamoDaClasse,
      inject: [RELOGIO],
      useFactory: (r: Clock) => new ProporRamoDaClasse(d.unidade, ramos, d.trilha, r),
    },
    {
      provide: AprovarRamoDaClasse,
      inject: [RELOGIO],
      useFactory: (r: Clock) => new AprovarRamoDaClasse(d.unidade, ramos, d.trilha, d.outbox, r),
    },
  ];
}

/** Ciclo de vida do prazo (HU24): o ajuste recalcula pelo motor com processo e calendário. */
function provedoresDosPrazos(
  d: DependenciasDaTabelaDePrazos,
  arquivos: ArmazenamentoArquivos,
  responsaveis: ResponsaveisDaEquipe,
  ia: ClassificadorIa | undefined,
): Provider[] {
  const prazos = new PrazosPostgres();
  const analisarTexto = new AnalisarTexto({
    unidade: d.unidade,
    regras: new RegrasPostgres(),
    taxonomia: new TaxonomiaPostgres(),
    ...(ia === undefined ? {} : { ia }),
  });
  const deps = (relogio: Clock) => ({
    unidade: d.unidade,
    prazos,
    trilha: d.trilha,
    outbox: d.outbox,
    relogio,
  });
  const comRelogio = <T>(classe: Type<T>, criar: (relogio: Clock) => T): Provider => ({
    provide: classe,
    inject: [RELOGIO],
    useFactory: criar,
  });
  return [
    // Compromissos (HU25) e cadastro assistido: regras rápidas e, com provedor, a IA (PZ-337).
    {
      provide: ListarCompromissos,
      useValue: new ListarCompromissos(d.unidade, new CompromissosPostgres()),
    },
    {
      provide: AgendarCompromisso,
      inject: [RELOGIO, ConsultarProcesso],
      useFactory: (r: Clock, processos: ConsultarProcesso<unknown>) =>
        new AgendarCompromisso(
          { ...deps(r), compromissos: new CompromissosPostgres() },
          async (id) => (await processos.executar(id)).ok,
        ),
    },
    comRelogio(
      CancelarCompromisso,
      (r) => new CancelarCompromisso({ ...deps(r), compromissos: new CompromissosPostgres() }),
    ),
    {
      provide: AnalisarTexto,
      useValue: analisarTexto,
    },
    comRelogio(
      AnalisarDocumento,
      (r) => new AnalisarDocumento(analisarTexto, new ExtratorPdf(), arquivos, r),
    ),
    { provide: LinkDoDocumento, useValue: new LinkDoDocumento(d.unidade, prazos, arquivos) },
    // Lista e busca levam os dias úteis restantes, do motor com o calendário do processo.
    {
      provide: ListarPrazos,
      inject: [
        RELOGIO,
        ConsultarProcesso,
        ConsultarDiasNaoUteis,
        ConsultarAnosSemCalendario,
        ProcessosParaBusca,
      ],
      useFactory: (
        r: Clock,
        processos: ConsultarProcesso<unknown>,
        dias: ConsultarDiasNaoUteis<unknown>,
        anos: ConsultarAnosSemCalendario<unknown>,
        doCliente: ProcessosParaBusca<unknown>,
      ) =>
        new ListarPrazos(
          d.unidade,
          prazos,
          r,
          processoNoCalendario(processos, dias, anos),
          processosDoCliente(doCliente),
        ),
    },
    {
      provide: BuscarPrazos,
      inject: [RELOGIO, ConsultarProcesso, ConsultarDiasNaoUteis, ConsultarAnosSemCalendario],
      useFactory: (
        r: Clock,
        processos: ConsultarProcesso<unknown>,
        dias: ConsultarDiasNaoUteis<unknown>,
        anos: ConsultarAnosSemCalendario<unknown>,
      ) =>
        new BuscarPrazos(d.unidade, prazos, {
          localizar: processoNoCalendario(processos, dias, anos),
          relogio: r,
        }),
    },
    {
      // Busca (HU28): o módulo busca compõe cadastro, prazos e publicações pelas APIs públicas.
      provide: Buscar,
      inject: [
        RELOGIO,
        ProcessosParaBusca,
        OabsParaBusca,
        BuscarPrazos,
        BuscarPublicacoes,
        ListarProcessos,
      ],
      useFactory: (
        r: Clock,
        processos: ProcessosParaBusca<unknown>,
        oabs: OabsParaBusca<unknown>,
        buscarPrazos: BuscarPrazos<unknown>,
        publicacoes: BuscarPublicacoes<unknown>,
        listar: ListarProcessos<unknown>,
      ) =>
        new Buscar(
          {
            processos: (f) => processos.executar(f),
            oabs: (texto) => oabs.executar(texto),
            conteudosComTexto: (texto) => publicacoes.conteudosComTexto(texto),
            prazos: (f) => buscarPrazos.executar(f),
            publicacoes: (f) => publicacoes.executar(f),
            processosPorNumero: async (numero, limite) => {
              const lista = await listar.executar({ numero, limite });
              if (!lista.ok) throw lista.erro;
              return lista.valor.itens.map((p) => ({
                id: p.id,
                numeroCnj: p.numeroCnj.replace(/\D/g, ''),
                tribunal: p.tribunal,
              }));
            },
          },
          r,
        ),
    },
    {
      // Agenda do calendário (HU27): a busca de prazos, os compromissos e o calendário forense.
      provide: ConsultarAgenda,
      inject: [Buscar, ProcessosParaBusca, ListarCompromissos, ConsultarDiasNaoUteis],
      useFactory: (
        buscar: Buscar,
        processos: ProcessosParaBusca<unknown>,
        compromissos: ListarCompromissos<unknown>,
        dias: ConsultarDiasNaoUteis<unknown>,
      ) =>
        new ConsultarAgenda(buscar, {
          processos: (f) => processos.executar(f),
          compromissos: async (de, ate) => {
            const r = await compromissos.executar({
              de: de.paraIso(),
              ate: ate.paraIso(),
              limite: 500,
            });
            if (!r.ok) throw r.erro;
            return r.valor;
          },
          diasNaoUteis: async (jurisdicao, de, ate) =>
            (await dias.diasNaoUteis(jurisdicao, de, ate)).map((dia) => ({
              ...dia,
              data: dia.data.paraIso(),
            })),
        }),
    },
    {
      provide: PainelDosPrazos,
      inject: [
        RELOGIO,
        ConsultarProcesso,
        ConsultarDiasNaoUteis,
        ConsultarAnosSemCalendario,
        ProcessosParaBusca,
      ],
      useFactory: (
        r: Clock,
        processos: ConsultarProcesso<unknown>,
        dias: ConsultarDiasNaoUteis<unknown>,
        anos: ConsultarAnosSemCalendario<unknown>,
        doCliente: ProcessosParaBusca<unknown>,
      ) =>
        new PainelDosPrazos(
          d.unidade,
          prazos,
          r,
          processoNoCalendario(processos, dias, anos),
          processosDoCliente(doCliente),
        ),
    },
    { provide: ConsultarPrazo, useValue: new ConsultarPrazo(d.unidade, prazos) },
    comRelogio(ConfirmarPrazo, (r) => new ConfirmarPrazo(deps(r))),
    comRelogio(CumprirPrazo, (r) => new CumprirPrazo(deps(r))),
    comRelogio(CancelarPrazo, (r) => new CancelarPrazo(deps(r))),
    { provide: RESPONSAVEIS_DA_EQUIPE, useValue: responsaveis },
    comRelogio(
      DelegarPrazo,
      (r) =>
        new DelegarPrazo(deps(r), async (usuarioId) =>
          (await responsaveis()).some((m) => m.usuarioId === usuarioId),
        ),
    ),
    {
      provide: CadastrarPrazoManual,
      inject: [RELOGIO, ConsultarProcesso, ConsultarDiasNaoUteis, ConsultarAnosSemCalendario],
      useFactory: (
        r: Clock,
        processos: ConsultarProcesso<unknown>,
        dias: ConsultarDiasNaoUteis<unknown>,
        anos: ConsultarAnosSemCalendario<unknown>,
      ) =>
        new CadastrarPrazoManual(
          new CalcularPrazoParaProcesso(
            processoNoCalendario(processos, dias, anos),
            new ResolverPrazoAplicavel(d.unidade, d.tabela),
          ),
          new CriarPrazo(d.unidade, prazos, d.trilha, d.outbox, r),
          r,
        ),
    },
    {
      provide: AjustarPrazo,
      inject: [RELOGIO, ConsultarProcesso, ConsultarDiasNaoUteis, ConsultarAnosSemCalendario],
      useFactory: (
        r: Clock,
        processos: ConsultarProcesso<unknown>,
        dias: ConsultarDiasNaoUteis<unknown>,
        anos: ConsultarAnosSemCalendario<unknown>,
      ) =>
        new AjustarPrazo(
          deps(r),
          new CalcularPrazoParaProcesso(
            processoNoCalendario(processos, dias, anos),
            new ResolverPrazoAplicavel(d.unidade, d.tabela),
          ),
        ),
    },
  ];
}

/** Casos de uso do calendário (HU13), ligados aos mesmos repositórios. */
function provedoresDoCalendario(d: DependenciasDoCalendario): Provider[] {
  const comRelogio = <T>(classe: Type<T>, criar: (relogio: Clock) => T): Provider => ({
    provide: classe,
    inject: [RELOGIO],
    useFactory: criar,
  });
  return [
    comRelogio(
      ProporEventoDoCalendario,
      (r) => new ProporEventoDoCalendario(d.unidade, d.globais, d.trilha, r),
    ),
    comRelogio(
      AprovarEventoDoCalendario,
      (r) => new AprovarEventoDoCalendario(d.unidade, d.globais, d.trilha, d.outbox, r),
    ),
    comRelogio(
      RevogarEventoDoCalendario,
      (r) => new RevogarEventoDoCalendario(d.unidade, d.globais, d.trilha, d.outbox, r),
    ),
    comRelogio(
      ImportarCalendario,
      (r) => new ImportarCalendario(d.unidade, d.globais, d.trilha, r),
    ),
    comRelogio(
      CadastrarFeriadoLocal,
      (r) => new CadastrarFeriadoLocal(d.unidade, d.locais, d.trilha, d.outbox, r),
    ),
    comRelogio(
      RevogarFeriadoLocal,
      (r) => new RevogarFeriadoLocal(d.unidade, d.locais, d.trilha, d.outbox, r),
    ),
    {
      provide: ConsultarCalendario,
      useValue: new ConsultarCalendario(d.unidade, d.globais, d.locais),
    },
    {
      provide: ConsultarDiasNaoUteis,
      useValue: new ConsultarDiasNaoUteis(d.unidade, d.globais, d.locais, d.cache),
    },
    // Anos sem calendário carregado: aviso no cálculo do prazo (PZ-330).
    {
      provide: ConsultarAnosSemCalendario,
      useValue: new ConsultarAnosSemCalendario(d.unidade, d.globais),
    },
    {
      // O calendário lê o processo só pela API pública do cadastro (CLAUDE.md, seção 6).
      provide: ConsultarDiasNaoUteisDoProcesso,
      inject: [ConsultarProcesso, ConsultarDiasNaoUteis],
      useFactory: (processos: ConsultarProcesso<unknown>, dias: ConsultarDiasNaoUteis<unknown>) =>
        new ConsultarDiasNaoUteisDoProcesso(async (id) => {
          const r = await processos.executar(id);
          return r.ok ? { tribunal: r.valor.tribunal, comarca: r.valor.comarca } : undefined;
        }, dias),
    },
  ];
}

interface DependenciasDoCadastro {
  readonly noTenant: UnidadeNoTenant<unknown>;
  readonly unidade: UnidadeDeTrabalho<unknown>;
  readonly contas: CriadorDeConta<unknown>;
  readonly verificacao: PreparadorDeVerificacao;
  readonly advogados: RepositorioDeAdvogados<unknown>;
  readonly processos: RepositorioDeProcessos<unknown>;
  readonly clientes: RepositorioDeClientes<unknown>;
  readonly trilha: TrilhaDeAuditoria<unknown>;
  readonly outbox: Outbox<unknown>;
  /** Conferência de painel (HU36); padrão: PostgreSQL. */
  readonly conferencias?: RepositorioDeConferencias<unknown>;
  /** Importação de processos por CSV (HU42); padrão: PostgreSQL. */
  readonly importacoes?: RepositorioDeImportacoes<unknown>;
  /** Nomes monitorados (HU42); padrão: PostgreSQL. */
  readonly nomes?: RepositorioDeNomesMonitorados<unknown>;
}

/** Casos de uso do cadastro (HU11), ligados aos mesmos repositórios. */
function provedoresDoCadastro(criar: (relogio: Clock) => DependenciasDoCadastro): Provider[] {
  const DEPENDENCIAS = Symbol('dependencias do cadastro');
  const caso = <T>(
    classe: Type<T>,
    montar: (d: DependenciasDoCadastro, r: Clock) => T,
  ): Provider => ({
    provide: classe,
    inject: [DEPENDENCIAS, RELOGIO],
    useFactory: montar,
  });
  return [
    { provide: DEPENDENCIAS, inject: [RELOGIO], useFactory: criar },
    caso(
      CadastrarAdvogado,
      (d, r) =>
        new CadastrarAdvogado(
          d.noTenant,
          d.contas,
          d.verificacao,
          d.advogados,
          d.trilha,
          d.outbox,
          r,
        ),
    ),
    caso(ConsultarPerfil, (d) => new ConsultarPerfil(d.unidade, d.advogados)),
    caso(ListarAdvogadosDaEquipe, (d) => new ListarAdvogadosDaEquipe(d.unidade, d.advogados)),
    caso(AtualizarPerfil, (d) => new AtualizarPerfil(d.unidade, d.advogados, d.trilha)),
    caso(AdicionarOab, (d) => new AdicionarOab(d.unidade, d.advogados, d.trilha, d.outbox)),
    caso(RemoverOab, (d) => new RemoverOab(d.unidade, d.advogados, d.trilha, d.outbox)),
    // Processos e clientes (HU12).
    caso(ListarProcessos, (d) => new ListarProcessos(d.unidade, d.processos)),
    caso(ContarProcessos, (d) => new ContarProcessos(d.unidade, d.processos)),
    caso(ProcessosParaBusca, (d) => new ProcessosParaBusca(d.unidade, d.processos)),
    caso(OabsParaBusca, (d) => new OabsParaBusca(d.unidade, d.advogados)),
    caso(ConsultarProcesso, (d) => new ConsultarProcesso(d.unidade, d.processos)),
    caso(
      CadastrarProcesso,
      (d, r) => new CadastrarProcesso(d.unidade, d.processos, d.clientes, d.trilha, d.outbox, r),
    ),
    caso(
      ImportarProcessos,
      (d, r) =>
        new ImportarProcessos(
          d.unidade,
          d.processos,
          d.importacoes ?? new ImportacoesPostgres(),
          d.trilha,
          d.outbox,
          r,
        ),
    ),
    caso(
      ListarNomesMonitorados,
      (d) => new ListarNomesMonitorados(d.unidade, d.nomes ?? new NomesMonitoradosPostgres()),
    ),
    caso(
      AdicionarNomeMonitorado,
      (d, r) =>
        new AdicionarNomeMonitorado(
          d.unidade,
          d.nomes ?? new NomesMonitoradosPostgres(),
          d.trilha,
          d.outbox,
          r,
        ),
    ),
    caso(
      RemoverNomeMonitorado,
      (d, r) =>
        new RemoverNomeMonitorado(
          d.unidade,
          d.nomes ?? new NomesMonitoradosPostgres(),
          d.trilha,
          d.outbox,
          r,
        ),
    ),
    caso(
      ConsultarImportacaoDeProcessos,
      (d) =>
        new ConsultarImportacaoDeProcessos(d.unidade, d.importacoes ?? new ImportacoesPostgres()),
    ),
    caso(
      AtualizarProcesso,
      (d) => new AtualizarProcesso(d.unidade, d.processos, d.clientes, d.trilha, d.outbox),
    ),
    caso(AlterarCobertura, (d) => new AlterarCobertura(d.unidade, d.processos, d.trilha, d.outbox)),
    caso(
      RegistrarConferencia,
      (d, r) =>
        new RegistrarConferencia(
          d.unidade,
          d.conferencias ?? new ConferenciasPostgres(),
          d.trilha,
          r,
        ),
    ),
    caso(
      ConsultarConferencias,
      (d, r) =>
        new ConsultarConferencias(d.unidade, d.conferencias ?? new ConferenciasPostgres(), r),
    ),
    caso(ListarClientes, (d) => new ListarClientes(d.unidade, d.clientes)),
    caso(ConsultarCliente, (d) => new ConsultarCliente(d.unidade, d.clientes)),
    caso(CadastrarCliente, (d, r) => new CadastrarCliente(d.unidade, d.clientes, d.trilha, r)),
    caso(AtualizarCliente, (d) => new AtualizarCliente(d.unidade, d.clientes, d.trilha)),
    caso(RemoverCliente, (d) => new RemoverCliente(d.unidade, d.clientes, d.trilha)),
  ];
}

interface DependenciasDeNotificacoes {
  readonly unidade: UnidadeDeTrabalho<unknown>;
  readonly notificacoes: RepositorioDeNotificacoes<unknown>;
  readonly destinos: DestinosDoUsuario<unknown>;
  readonly supressao: ListaDeSupressao<unknown>;
  /** Envios manuais com problema entram nos avisos (PZ-361); sem ele, o aviso não aparece. */
  readonly envios?: Pick<RepositorioDeEnvios<unknown>, 'comProblemaDesde'>;
  readonly consentimentos: RepositorioDeConsentimentos<unknown>;
  readonly push: RepositorioDeDestinosPush<unknown>;
  readonly trilha: TrilhaDeAuditoria<unknown>;
  readonly outbox: Outbox<unknown>;
}

/**
 * Ciência (HU33): token com HMAC derivado da CHAVE_CIFRAGEM; o prazo (processo, ato, vencimento)
 * pelas APIs públicas de prazos e cadastro.
 */
function provedoresDaCiencia(d: DependenciasDaTabelaDePrazos, chave: string): Provider[] {
  const tokens = new TokensHmac(Buffer.from(chave, 'base64'));
  const noTenant = <T>(tenantId: Uuid, trabalho: () => Promise<T>) =>
    executarNoTenant(tenantId, trabalho);
  const dadosDoPrazo =
    (consultar: ConsultarPrazo<unknown>, processos: ConsultarProcesso<unknown>) =>
    async (prazoId: Uuid) => {
      const prazo = await consultar.executar(prazoId);
      if (!prazo.ok) return undefined;
      const processo = await processos.executar(prazo.valor.processoId);
      return {
        prazoId,
        numeroProcesso: processo.ok ? processo.valor.numeroCnj : 'sem número',
        tipoAto: prazo.valor.tipoAto,
        vencimento: prazo.valor.vencimento,
        status: prazo.valor.status,
      };
    };
  return [
    {
      provide: ConsultarLinkDeCiencia,
      inject: [RELOGIO, ConsultarPrazo, ConsultarProcesso],
      useFactory: (
        r: Clock,
        prazos: ConsultarPrazo<unknown>,
        processos: ConsultarProcesso<unknown>,
      ) =>
        new ConsultarLinkDeCiencia(
          noTenant,
          d.unidade,
          new CienciaPostgres(),
          tokens,
          dadosDoPrazo(prazos, processos),
          r,
        ),
    },
    {
      provide: ConfirmarCiencia,
      inject: [RELOGIO, ConsultarPrazo, ConsultarProcesso],
      useFactory: (
        r: Clock,
        prazos: ConsultarPrazo<unknown>,
        processos: ConsultarProcesso<unknown>,
      ) =>
        new ConfirmarCiencia(
          noTenant,
          d.unidade,
          new CienciaPostgres(),
          tokens,
          dadosDoPrazo(prazos, processos),
          d.trilha,
          d.outbox,
          r,
        ),
    },
    {
      provide: RegistrarVisualizacao,
      inject: [ConsultarPrazo, ConsultarProcesso],
      useFactory: (prazos: ConsultarPrazo<unknown>, processos: ConsultarProcesso<unknown>) =>
        new RegistrarVisualizacao(
          d.unidade,
          new CienciaPostgres(),
          dadosDoPrazo(prazos, processos),
        ),
    },
  ];
}

/** Casos de uso das notificações (HU30): avisos de entrega, consentimentos e push. */
function provedoresDeNotificacoes(
  criar: (relogio: Clock) => DependenciasDeNotificacoes,
): Provider[] {
  const DEPENDENCIAS = Symbol('dependencias das notificacoes');
  const caso = <T>(
    classe: Type<T>,
    montar: (d: DependenciasDeNotificacoes, r: Clock) => T,
  ): Provider => ({ provide: classe, inject: [DEPENDENCIAS, RELOGIO], useFactory: montar });
  return [
    { provide: DEPENDENCIAS, inject: [RELOGIO], useFactory: criar },
    caso(
      ConsultarAvisosDeEntrega,
      (d, r) =>
        new ConsultarAvisosDeEntrega(
          d.unidade,
          d.notificacoes,
          d.destinos,
          d.supressao,
          r,
          d.envios,
        ),
    ),
    caso(ListarConsentimentos, (d) => new ListarConsentimentos(d.unidade, d.consentimentos)),
    caso(
      ConcederConsentimento,
      (d, r) => new ConcederConsentimento(d.unidade, d.consentimentos, d.trilha, d.outbox, r),
    ),
    caso(
      RevogarConsentimento,
      (d, r) => new RevogarConsentimento(d.unidade, d.consentimentos, d.trilha, d.outbox, r),
    ),
    caso(RegistrarDestinoPush, (d, r) => new RegistrarDestinoPush(d.unidade, d.push, d.trilha, r)),
    caso(DesativarDestinoPush, (d) => new DesativarDestinoPush(d.unidade, d.push, d.trilha)),
    // Preferências (HU31): o worker reprograma os lembretes pelo evento.
    caso(
      ConsultarPreferencias,
      (d) => new ConsultarPreferencias(d.unidade, new PreferenciasPostgres()),
    ),
    caso(
      AlterarPreferencias,
      (d, r) =>
        new AlterarPreferencias(d.unidade, new PreferenciasPostgres(), d.trilha, d.outbox, r),
    ),
  ];
}

/**
 * Composição da api (CLAUDE.md, seção 6): só liga módulos, controllers e infraestrutura HTTP.
 * Módulos entram por lista explícita.
 */

/** Webhooks de entrada por adaptador; sem tópico SNS configurado, `/v1/webhooks/ses` é 404. */
function receptoresDoAmbiente(ambiente: AmbienteApi): ReadonlyMap<string, ReceptorWebhook> {
  const receptores = new Map<string, ReceptorWebhook>();
  if (ambiente.SES_TOPICOS_SNS.length > 0) {
    receptores.set(DESCRITOR_SES.id, new WebhooksSes({ topicos: ambiente.SES_TOPICOS_SNS }));
  }
  return receptores;
}

/**
 * Webhooks de saída (HU49, ADR-023): segredo do HMAC cifrado (ADR-021). Fora de produção aceita
 * HTTP, para o receptor de teste local.
 */
function provedoresDosWebhooks(
  base: NonNullable<OpcoesApi['webhooks']>,
  cifra: CifraDoSegredo,
  exigirHttps: boolean,
): Provider[] {
  const deps = (relogio: Clock): DependenciasDosWebhooks<unknown> => ({
    ...base,
    cifra,
    criptografia: new CriptografiaNode(),
    relogio,
  });
  const fabrica = <T>(classe: Type<T>, criar: (d: DependenciasDosWebhooks<unknown>) => T) => ({
    provide: classe,
    inject: [RELOGIO],
    useFactory: (relogio: Clock) => criar(deps(relogio)),
  });
  return [
    fabrica(RegistrarAssinatura, (d) => new RegistrarAssinatura(d, exigirHttps)),
    fabrica(ListarAssinaturas, (d) => new ListarAssinaturas(d)),
    fabrica(DesativarAssinatura, (d) => new DesativarAssinatura(d)),
    fabrica(TestarAssinatura, (d) => new TestarAssinatura(d)),
    fabrica(ListarEntregas, (d) => new ListarEntregas(d)),
    fabrica(ReenviarEntrega, (d) => new ReenviarEntrega(d)),
  ];
}

/** Equipe do escritório (HU41): convites, perfis e desativação. */
function provedoresDaEquipe(
  base: Omit<DependenciasDaEquipe<unknown>, 'relogio'>,
  extra: {
    hasher: HasherDeSenha;
    sessoes: ArmazemDeSessoes;
    dispositivos: RepositorioDeDispositivos;
    renovacoes: ArmazemDeRenovacoes;
  },
): Provider[] {
  const fabrica = <T>(classe: Type<T>, criar: (d: DependenciasDaEquipe<unknown>) => T) => ({
    provide: classe,
    inject: [RELOGIO],
    useFactory: (relogio: Clock) => criar({ ...base, relogio }),
  });
  return [
    fabrica(ListarEquipe, (d) => new ListarEquipe(d)),
    fabrica(ConvidarMembro, (d) => new ConvidarMembro(d)),
    fabrica(CancelarConvite, (d) => new CancelarConvite(d)),
    fabrica(AlterarPerfisDoMembro, (d) => new AlterarPerfisDoMembro(d)),
    fabrica(DescreverConvite, (d) => new DescreverConvite(d)),
    fabrica(AceitarConvite, (d) => new AceitarConvite(d, extra.hasher, noTenantDoBanco)),
    fabrica(
      DesativarMembro,
      (d) => new DesativarMembro(d, extra.sessoes, extra.dispositivos, extra.renovacoes),
    ),
  ];
}

@Module({})
export class AppModule {
  static registrar(opcoes: OpcoesApi): DynamicModule {
    const recursos = new RecursosDaApi(opcoes.ambiente);
    const webhooks = new WebhooksPostgres();
    const credenciais = opcoes.identidade?.credenciais ?? new CredenciaisPostgres(recursos.banco);
    const sessoes = opcoes.identidade?.sessoes ?? new SessoesRedis(recursos.redis);
    const segundoFator =
      opcoes.identidade?.segundoFator ?? new SegundoFatorPostgres(recursos.banco);
    const segredos = new SegredosTotp();
    // Chaves de dados (HU37, ADR-021): segredos do 2FA, CPF e documento do cliente cifrados.
    const chaves = new ProvedorChavesLocal(
      opcoes.ambiente.CHAVE_CIFRAGEM,
      opcoes.ambiente.CHAVES_DE_DADOS,
    );
    const cifra = new CifraVersionada(chaves, opcoes.ambiente.CHAVE_CIFRAGEM);
    const protecao = protecaoDeCampos(chaves, opcoes.ambiente.CHAVE_CIFRAGEM);
    const tokens = new GeradorDeTokensSeguro();
    const acessos = opcoes.identidade?.acessos ?? new AcessosPostgres(recursos.banco);
    const tentativas = opcoes.identidade?.tentativas ?? new TentativasRedis(recursos.redis);
    const publicador = opcoes.identidade?.publicador ?? new PublicadorOutbox(recursos.banco);
    const redefinicoes = opcoes.identidade?.redefinicoes ?? new RedefinicoesRedis(recursos.redis);
    const hasher = new HasherArgon2();
    const dispositivos =
      opcoes.identidade?.dispositivos ?? new DispositivosPostgres(recursos.banco);
    const renovacoes = opcoes.identidade?.renovacoes ?? new RenovacoesRedis(recursos.redis);
    const clientesOAuth =
      opcoes.identidade?.clientesOAuth ?? new ClientesOAuthPostgres(recursos.banco);
    const codigosOAuth = opcoes.identidade?.codigosOAuth ?? new CodigosRedis(recursos.redis);
    const registrosOAuth =
      opcoes.identidade?.registrosOAuth ??
      new RegistrosDinamicosPostgres(recursos.banco, opcoes.ambiente.APP_OAUTH_REDIRECT_URIS);
    const perfis = opcoes.identidade?.perfis ?? new PerfisPostgres(recursos.banco);
    const tenantsPostgres = new TenantsPostgres();
    const impersonacao = opcoes.identidade?.impersonacao ?? {
      unidade: recursos.banco,
      tenants: tenantsPostgres,
      trilha: new TrilhaPostgres(),
    };
    // Nos testes, o mesmo repositório em memória da impersonação, quando ele administra tenants.
    const tenantsAdministrados = opcoes.identidade?.tenantsAdministrados ?? tenantsPostgres;
    const filas = opcoes.filas ?? filasDoAmbiente(recursos);
    const calendario = opcoes.calendario ?? {
      unidade: recursos.banco,
      globais: new EventosGlobaisPostgres(),
      locais: new FeriadosLocaisPostgres(),
      trilha: new TrilhaPostgres(),
      outbox: new OutboxPostgres(),
      cache: new CacheDeDiasNaoUteisRedis(recursos.redis, (erro) => {
        registrarErro(logger, erro, 'cache do calendário indisponível', 'calendario.cache');
      }),
    };
    // Tokens de verificação de e-mail (HU11): mesmo armazém da redefinição, outro prefixo.
    const verificacoesDeEmail =
      opcoes.identidade?.verificacoesDeEmail ??
      new RedefinicoesRedis(recursos.redis, 'pz:verificacao-email:');
    const cadastro =
      opcoes.cadastro ??
      ((relogio: Clock): DependenciasDoCadastro => ({
        noTenant: {
          executar: (tenantId, trabalho) =>
            noTenantDoBanco(tenantId, () => recursos.banco.executar(trabalho)),
        },
        unidade: recursos.banco,
        contas: new CriarConta(hasher, new ContasPostgres()),
        verificacao: {
          preparar: (conta) =>
            new SolicitarVerificacaoDeEmail(verificacoesDeEmail, tokens, cifra, relogio).preparar({
              ...conta,
              email: conta.email as Email,
            }),
        },
        advogados: new AdvogadosPostgres(relogio, protecao),
        processos: new ProcessosPostgres(relogio),
        clientes: new ClientesPostgres(protecao),
        trilha: new TrilhaPostgres(),
        outbox: new OutboxPostgres(),
      }));
    const notificacoes =
      opcoes.notificacoes ??
      ((relogio: Clock): DependenciasDeNotificacoes => {
        // Destinos pelas APIs públicas: e-mail da conta (identidade) e cópias (cadastro).
        const contas = new EmailsDosUsuariosPostgres();
        const advogados = new AdvogadosPostgres(relogio, protecao);
        const destinos: DestinosDoUsuario<Transacao> = {
          emails: async (tx, usuarioId) => {
            const principal = await contas.emailDe(tx, usuarioId);
            const advogado = await advogados.buscarPorUsuario(tx, usuarioId);
            return {
              ...(principal === undefined ? {} : { principal }),
              copias: advogado?.estado.emailsAdicionais ?? [],
            };
          },
        };
        return {
          unidade: recursos.banco,
          notificacoes: new NotificacoesPostgres(),
          destinos,
          supressao: new SupressaoPostgres(),
          envios: new EnviosPostgres(),
          consentimentos: new ConsentimentosPostgres(),
          push: new DestinosPushPostgres(),
          trilha: new TrilhaPostgres(),
          outbox: new OutboxPostgres(),
        };
      });
    const feedsDaAgenda = opcoes.agenda?.feeds ?? new FeedsPostgres(recursos.banco);
    const unidadeDaAgenda = opcoes.agenda?.unidade ?? recursos.banco;
    const trilhaDaAgenda = opcoes.agenda?.trilha ?? new TrilhaPostgres();
    const tabelaDePrazos: DependenciasDaTabelaDePrazos = opcoes.tabelaDePrazos ?? {
      unidade: recursos.banco,
      tipos: new TiposDeAtoPostgres(),
      tabela: new TabelaPostgres(),
      trilha: new TrilhaPostgres(),
      outbox: new OutboxPostgres(),
    };
    const provedores: Provider[] = [
      { provide: RecursosDaApi, useValue: recursos },
      {
        provide: RESUMO_DA_PUBLICACAO,
        useValue:
          opcoes.resumoDaPublicacao ??
          ((conteudoId: string) =>
            recursos.banco.executar((tx) =>
              new ConsultarResumo(new ResumosPostgres()).executar(tx, conteudoId as Uuid),
            )),
      },
      ...provedoresDosWebhooks(
        opcoes.webhooks ?? {
          unidade: recursos.banco,
          assinaturas: new AssinaturasDeWebhookPostgres(),
          entregas: new EntregasDeWebhookPostgres(),
          trilha: new TrilhaPostgres(),
          outbox: new OutboxPostgres(),
        },
        cifra,
        opcoes.ambiente.NODE_ENV === 'production',
      ),
      ...provedoresDeNotificacoes(notificacoes),
      { provide: AMBIENTE, useValue: opcoes.ambiente },
      { provide: RELOGIO, useValue: opcoes.relogio ?? new SystemClock() },
      {
        provide: VERIFICADORES,
        useValue: opcoes.verificadores ?? verificadoresDoAmbiente(opcoes.ambiente),
      },
      {
        provide: ConsultarSituacao,
        inject: [VERIFICADORES, RELOGIO],
        useFactory: (verificadores: VerificadorDeDependencia[], relogio: Clock) =>
          new ConsultarSituacao(verificadores, relogio, opcoes.ambiente.VERSAO),
      },
      {
        provide: CAIXA_DE_WEBHOOKS,
        // Webhook gravado sem tenant (ainda desconhecido), como pz_app: só INSERT na tabela global.
        useValue:
          opcoes.caixaDeWebhooks ??
          ({
            gravar: (webhook) =>
              recursos.banco.executarSemTenant('webhook de entrada', (tx) =>
                webhooks.gravar(tx, webhook),
              ),
          } satisfies CaixaDeWebhooks),
      },
      {
        provide: ProtecaoDeAcesso,
        inject: [RELOGIO],
        useFactory: (relogio: Clock) =>
          new ProtecaoDeAcesso(tentativas, acessos, relogio, publicador),
      },
      {
        provide: Autenticar,
        inject: [RELOGIO, ProtecaoDeAcesso],
        useFactory: (relogio: Clock, protecao: ProtecaoDeAcesso) =>
          new Autenticar(credenciais, new HasherArgon2(), sessoes, tokens, relogio, protecao),
      },
      { provide: ConsultarAcessos, useValue: new ConsultarAcessos(acessos) },
      {
        provide: ConsultarPermissoes,
        useValue: new ConsultarPermissoes(perfis, (permissao) => {
          registrarErro(
            logger,
            new Error(`Permissão fora do catálogo concedida por perfil: ${permissao}`),
            'perfil concede permissão desconhecida (ignorada)',
            'api.permissoes',
          );
        }),
      },
      {
        provide: RegistrarDispositivo,
        inject: [RELOGIO],
        useFactory: (relogio: Clock) =>
          new RegistrarDispositivo(dispositivos, sessoes, renovacoes, tokens, publicador, relogio),
      },
      {
        provide: RenovarTokens,
        inject: [RELOGIO],
        useFactory: (relogio: Clock) =>
          new RenovarTokens(
            dispositivos,
            sessoes,
            renovacoes,
            tokens,
            publicador,
            relogio,
            noTenantDoBanco,
          ),
      },
      { provide: ListarDispositivos, useValue: new ListarDispositivos(dispositivos) },
      {
        provide: RegistrarClienteOAuth,
        inject: [RELOGIO, ConsultarPermissoes],
        useFactory: (relogio: Clock, permissoes: ConsultarPermissoes) =>
          new RegistrarClienteOAuth(clientesOAuth, permissoes, tokens, publicador, relogio),
      },
      { provide: ListarClientesOAuth, useValue: new ListarClientesOAuth(clientesOAuth) },
      {
        provide: RevogarClienteOAuth,
        inject: [RELOGIO],
        useFactory: (relogio: Clock) =>
          new RevogarClienteOAuth(
            clientesOAuth,
            sessoes,
            dispositivos,
            renovacoes,
            publicador,
            relogio,
          ),
      },
      ...provedoresDaEquipe(
        {
          ...(opcoes.identidade?.equipe ?? {
            unidade: recursos.banco,
            equipe: new EquipePostgres(recursos.banco),
            trilha: new TrilhaPostgres(),
            outbox: new OutboxPostgres(),
          }),
          credenciais,
          tokens,
          cifra,
        },
        { hasher, sessoes, dispositivos, renovacoes },
      ),
      {
        provide: DescreverAutorizacao,
        inject: [ConsultarPermissoes],
        useFactory: (permissoes: ConsultarPermissoes) =>
          new DescreverAutorizacao(clientesOAuth, registrosOAuth, permissoes),
      },
      {
        provide: RegistrarClienteDinamico,
        inject: [RELOGIO],
        useFactory: (relogio: Clock) => new RegistrarClienteDinamico(registrosOAuth, relogio),
      },
      {
        provide: AutorizarCliente,
        inject: [RELOGIO, ConsultarPermissoes],
        useFactory: (relogio: Clock, permissoes: ConsultarPermissoes) =>
          new AutorizarCliente(
            clientesOAuth,
            registrosOAuth,
            permissoes,
            codigosOAuth,
            tokens,
            publicador,
            relogio,
          ),
      },
      {
        provide: TrocarCodigoPorTokens,
        inject: [RELOGIO],
        useFactory: (relogio: Clock) =>
          new TrocarCodigoPorTokens(
            clientesOAuth,
            codigosOAuth,
            desafioPkce,
            dispositivos,
            sessoes,
            renovacoes,
            tokens,
            publicador,
            relogio,
            noTenantDoBanco,
          ),
      },
      {
        provide: EmitirTokenDeCliente,
        inject: [RELOGIO],
        useFactory: (relogio: Clock) =>
          new EmitirTokenDeCliente(clientesOAuth, sessoes, tokens, relogio, noTenantDoBanco),
      },
      {
        provide: RevogarDispositivo,
        inject: [RELOGIO],
        useFactory: (relogio: Clock) =>
          new RevogarDispositivo(dispositivos, sessoes, renovacoes, publicador, relogio),
      },
      {
        provide: SolicitarRedefinicaoDeSenha,
        inject: [RELOGIO],
        useFactory: (relogio: Clock) =>
          new SolicitarRedefinicaoDeSenha(
            credenciais,
            redefinicoes,
            tokens,
            cifra,
            publicador,
            relogio,
          ),
      },
      {
        provide: RedefinirSenha,
        useValue: new RedefinirSenha(
          redefinicoes,
          new RegistrarCredencial(credenciais, hasher, sessoes),
          tentativas,
          noTenantDoBanco,
        ),
      },
      {
        provide: JANELA_DE_REQUISICOES,
        useValue: opcoes.janelaDeRequisicoes ?? new JanelaRedis(recursos.redis),
      },
      {
        provide: ValidarSessao,
        inject: [RELOGIO],
        useFactory: (relogio: Clock) => new ValidarSessao(sessoes, relogio),
      },
      {
        provide: EncerrarSessao,
        inject: [ProtecaoDeAcesso],
        useFactory: (protecao: ProtecaoDeAcesso) => new EncerrarSessao(sessoes, protecao),
      },
      {
        provide: ConfigurarSegundoFator,
        useValue: new ConfigurarSegundoFator(segundoFator, segredos, cifra),
      },
      {
        provide: AtivarSegundoFator,
        inject: [RELOGIO],
        useFactory: (relogio: Clock) =>
          new AtivarSegundoFator(segundoFator, segredos, cifra, relogio),
      },
      {
        provide: VerificarSegundoFator,
        inject: [RELOGIO, ProtecaoDeAcesso],
        useFactory: (relogio: Clock, protecao: ProtecaoDeAcesso) =>
          new VerificarSegundoFator(segundoFator, segredos, cifra, relogio, protecao),
      },
      {
        provide: ElevarSessao,
        inject: [RELOGIO],
        useFactory: (relogio: Clock) => new ElevarSessao(sessoes, tokens, relogio),
      },
      {
        provide: IniciarImpersonacao,
        inject: [RELOGIO],
        useFactory: (relogio: Clock) =>
          new IniciarImpersonacao({ ...impersonacao, sessoes, noTenant: noTenantDoBanco, relogio }),
      },
      {
        provide: EncerrarImpersonacao,
        inject: [RELOGIO],
        useFactory: (relogio: Clock) =>
          new EncerrarImpersonacao({
            ...impersonacao,
            sessoes,
            noTenant: noTenantDoBanco,
            relogio,
          }),
      },
      { provide: ReprocessarJobMorto, useValue: new ReprocessarJobMorto(filas.reprocessamento) },
      {
        provide: ConsultarIntegracoes,
        inject: [RELOGIO],
        useFactory: (relogio: Clock) => new ConsultarIntegracoes(filas.integracoes, relogio),
      },
      { provide: ConsultarFilas, useValue: new ConsultarFilas(filas.contador) },
      {
        provide: ListarSupressoes,
        useValue:
          opcoes.supressoes === undefined
            ? new ListarSupressoes(recursos.banco, new SupressaoPostgres())
            : new ListarSupressoes(opcoes.supressoes.unidade, opcoes.supressoes.consulta),
      },
      {
        provide: ListarRevisaoManual,
        useValue:
          opcoes.revisaoManual === undefined
            ? new ListarRevisaoManual(recursos.banco, new RevisaoManualPostgres())
            : new ListarRevisaoManual(opcoes.revisaoManual.unidade, opcoes.revisaoManual.consulta),
      },
      // Curadoria a partir das correções (HU22): tabela global, decisão no tenant plataforma.
      {
        provide: ListarCandidatos,
        useValue: new ListarCandidatos(recursos.banco, new CandidatosPostgres()),
      },
      {
        provide: DecidirCandidato,
        inject: [RELOGIO],
        useFactory: (relogio: Clock) =>
          new DecidirCandidato(
            recursos.banco,
            new CandidatosPostgres(),
            new TrilhaPostgres(),
            relogio,
          ),
      },
      {
        provide: ExportarCasosAceitos,
        useValue: new ExportarCasosAceitos(recursos.banco, new CandidatosPostgres()),
      },
      {
        provide: ConsultarUsoDeIa,
        inject: [RELOGIO],
        useFactory: (relogio: Clock) =>
          opcoes.usoDeIa === undefined
            ? new ConsultarUsoDeIa(recursos.banco, new UsoDeIaPostgres(), relogio)
            : new ConsultarUsoDeIa(opcoes.usoDeIa.unidade, opcoes.usoDeIa.consulta, relogio),
      },
      ...[ListarTenants, DetalharTenant, AlterarAssinatura, SuspenderTenant, ReativarTenant].map(
        (CasoDeUso) => ({
          provide: CasoDeUso,
          inject: [RELOGIO],
          useFactory: (relogio: Clock) =>
            new CasoDeUso({
              unidade: impersonacao.unidade,
              tenants: tenantsAdministrados,
              trilha: impersonacao.trilha,
              noTenant: noTenantDoBanco,
              sessoes,
              relogio,
            }),
        }),
      ),
      { provide: FILAS_DO_PAINEL, useValue: filas.painel },
      ...provedoresDoCalendario(calendario),
      {
        provide: ConsultarStatusDaCaptura,
        inject: [RELOGIO],
        useFactory: (relogio: Clock) =>
          new ConsultarStatusDaCaptura(
            opcoes.statusDaCaptura?.unidade ?? recursos.banco,
            opcoes.statusDaCaptura?.leitura ?? new LeituraDoStatusPostgres(),
            opcoes.ambiente.CAPTURA_FONTE,
            relogio,
          ),
      },
      {
        provide: ConsultarPainelDaCaptura,
        inject: [RELOGIO],
        useFactory: (relogio: Clock) =>
          new ConsultarPainelDaCaptura(
            opcoes.statusDaCaptura?.unidade ?? recursos.banco,
            opcoes.statusDaCaptura?.painel ?? new LeituraDoPainelPostgres(),
            opcoes.ambiente.CAPTURA_FONTE,
            relogio,
          ),
      },
      {
        provide: SolicitarBuscaAgora,
        inject: [RELOGIO],
        useFactory: (relogio: Clock) =>
          new SolicitarBuscaAgora(
            opcoes.statusDaCaptura?.unidade ?? recursos.banco,
            opcoes.statusDaCaptura?.busca ?? new BuscaAgoraPostgres(),
            opcoes.statusDaCaptura?.trilha ?? new TrilhaPostgres(),
            opcoes.statusDaCaptura?.outbox ?? new OutboxPostgres(),
            relogio,
          ),
      },
      ...provedoresDasPublicacoes(
        opcoes.publicacoes ?? {
          unidade: recursos.banco,
          leitura: new LeituraPostgres(),
          trilha: new TrilhaPostgres(),
          conferencia: (relogio) => {
            // O processo da publicação confirmada vem do cadastro, como na ingestão (HU18).
            const obterOuCriar = new ObterOuCriarProcesso(
              {
                executar: (tenantId, trabalho) =>
                  executarNoTenant(tenantId, () => recursos.banco.executar(trabalho)),
              },
              new ProcessosPostgres(relogio),
              new TrilhaPostgres(),
              new OutboxPostgres(),
              relogio,
            );
            return {
              publicacoes: new PublicacoesPostgres(),
              outbox: new OutboxPostgres(),
              obterProcesso: async (tenantId, numeroCnj) => {
                const r = await obterOuCriar.executar(tenantId, numeroCnj);
                if (!r.ok) throw r.erro;
                return r.valor.processoId;
              },
            };
          },
        },
      ),
      ...provedoresDaPrivacidade(
        opcoes.privacidade ?? {
          unidade: recursos.banco,
          exportacoes: new ExportacoesPostgres(),
          trilha: new TrilhaPostgres(),
          outbox: new OutboxPostgres(),
          armazenamento: arquivosDoAmbiente(opcoes.ambiente),
          encerramentos: new EncerramentosPostgres(),
        },
      ),
      ...provedoresDosRelatorios(
        opcoes.relatorios ?? {
          unidade: recursos.banco,
          relatorios: new RelatoriosPostgres(),
          trilha: new TrilhaPostgres(),
          outbox: new OutboxPostgres(),
          armazenamento: arquivosDoAmbiente(opcoes.ambiente),
          historicoVisivel: async (prazoId, leitor) => {
            const prazo = await recursos.banco.executar((tx) =>
              new PrazosPostgres().buscar(tx, prazoId as Uuid),
            );
            // A regra é do módulo auditoria (RF88); prazo inexistente a geração avisa.
            return (
              prazo === undefined || podeVerHistoricoDoPrazo(leitor, prazo.estado.responsavelId)
            );
          },
        },
      ),
      ...provedoresDoHistorico(opcoes.historico ?? historicoDoBanco(recursos.banco)),
      ...provedoresDosEnvios(
        opcoes.envios ?? {
          unidade: recursos.banco,
          emails: emailsInternos(
            new EmailsDoEscritorioPostgres(),
            new EmailsAdicionaisDosAdvogadosPostgres(),
          ),
          envios: new EnviosPostgres(),
          existe: recursoDoEnvioExiste({
            prazos: new PrazosPostgres(),
            publicacoes: new LeituraPostgres(),
            relatorios: new RelatoriosPostgres(),
          }) as RecursoDoEnvioExiste<unknown>,
          trilha: new TrilhaPostgres(),
          outbox: new OutboxPostgres(),
        },
      ),
      ...provedoresDosTermos(
        opcoes.termos ?? {
          noTenant: {
            executar: (tenantId, trabalho) =>
              noTenantDoBanco(tenantId, () => recursos.banco.executar(trabalho)),
          },
          documentos: new DocumentosPostgres(),
          aceites: new AceitesPostgres(),
          trilha: new TrilhaPostgres(),
        },
      ),
      ...provedoresDaTabelaDePrazos(tabelaDePrazos),
      ...provedoresDosPrazos(
        tabelaDePrazos,
        arquivosDoAmbiente(opcoes.ambiente),
        opcoes.responsaveisDaEquipe ??
          (() =>
            recursos.banco.executar((tx) =>
              new UsuariosComPermissaoPostgres().membros(tx, 'prazos:ler'),
            )),
        opcoes.ia !== undefined
          ? (opcoes.ia ?? undefined)
          : classificadorIaDoAmbiente(
              opcoes.ambiente,
              recursos.banco,
              recursos.redis,
              new SystemClock(),
              [],
            ),
      ),
      {
        // Regras rápidas pela curadoria (PZ-313): versões globais, auditadas no tenant da curadoria.
        provide: CuradoriaDasRegras,
        inject: [RELOGIO],
        useFactory: (relogio: Clock) =>
          opcoes.curadoriaDeRegras ??
          new CuradoriaDasRegras(
            recursos.banco,
            new CuradoriaDeRegrasPostgres(),
            new TrilhaPostgres(),
            relogio,
          ),
      },
      {
        // Agenda pessoal (HU50): .ics e feed privado pelas APIs públicas de busca e cadastro.
        provide: GerarAgendaIcs,
        inject: [RELOGIO, Buscar, ConsultarProcesso, ConsultarTabelaDePrazos],
        useFactory: (
          relogio: Clock,
          buscar: Buscar,
          consultarProcesso: ConsultarProcesso<unknown>,
          tabela: ConsultarTabelaDePrazos<unknown>,
        ) =>
          new GerarAgendaIcs(
            opcoes.agenda?.fonte ??
              fonteDaAgenda({
                buscar,
                consultarProcesso,
                tabela,
                noTenant: (tenantId, trabalho) => noTenantDoBanco(tenantId, trabalho),
              }),
            relogio,
            opcoes.ambiente.PORTAL_URL,
          ),
      },
      {
        provide: ConsultarFeedDaAgenda,
        useFactory: () => new ConsultarFeedDaAgenda(unidadeDaAgenda, feedsDaAgenda),
      },
      {
        provide: CriarFeedDaAgenda,
        inject: [RELOGIO],
        useFactory: (relogio: Clock) =>
          new CriarFeedDaAgenda(
            unidadeDaAgenda,
            feedsDaAgenda,
            tokensDoFeed,
            trilhaDaAgenda,
            relogio,
          ),
      },
      {
        provide: RevogarFeedDaAgenda,
        inject: [RELOGIO],
        useFactory: (relogio: Clock) =>
          new RevogarFeedDaAgenda(unidadeDaAgenda, feedsDaAgenda, trilhaDaAgenda, relogio),
      },
      {
        provide: LerFeedDaAgenda,
        inject: [RELOGIO, GerarAgendaIcs],
        useFactory: (relogio: Clock, gerar: GerarAgendaIcs) =>
          new LerFeedDaAgenda(
            unidadeDaAgenda,
            feedsDaAgenda,
            tokensDoFeed,
            (tenantId, trabalho) => noTenantDoBanco(tenantId, trabalho),
            gerar,
            relogio,
          ),
      },
      {
        // Catálogo de ferramentas de IA (HU59): leitura pelas APIs públicas, auditada no tenant.
        provide: CatalogoDeFerramentas,
        inject: [Buscar, ConsultarProcesso, CadastrarPrazoManual, ConsultarPrazo],
        useFactory: (
          buscar: Buscar,
          consultarProcesso: ConsultarProcesso<unknown>,
          cadastrarPrazo: CadastrarPrazoManual<unknown>,
          consultarPrazo: ConsultarPrazo<unknown>,
        ) =>
          opcoes.catalogoDeFerramentas ??
          catalogoDeFerramentas({
            buscar,
            consultarProcesso,
            cadastrarPrazo,
            consultarPrazo,
            unidade: tabelaDePrazos.unidade,
            trilha: tabelaDePrazos.trilha,
            noTenant: (tenantId, trabalho) => noTenantDoBanco(tenantId, trabalho),
          }),
      },
      ...provedoresDaCiencia(tabelaDePrazos, opcoes.ambiente.CHAVE_CIFRAGEM),
      ...provedoresDoCadastro(cadastro),
      {
        provide: VerificarEmail,
        inject: [RELOGIO],
        useFactory: (relogio: Clock) =>
          new VerificarEmail(
            verificacoesDeEmail,
            recursos.banco,
            new VerificacaoDeEmailPostgres(),
            new TrilhaPostgres(),
            noTenantDoBanco,
            relogio,
          ),
      },
      { provide: APP_INTERCEPTOR, useClass: ContextoDoUsuario },
      { provide: APP_INTERCEPTOR, useClass: LimiteDoTenant },
      {
        provide: RECEPTORES_DE_WEBHOOK,
        useValue: opcoes.receptoresDeWebhook ?? receptoresDoAmbiente(opcoes.ambiente),
      },
      {
        provide: VERSOES_MINIMAS,
        useValue: opcoes.versoesMinimas ?? versoesMinimasDoBanco(recursos.banco),
      },
      // Ordem importa: app desatualizado (HU63) e limite por IP antes da autenticação.
      { provide: APP_GUARD, useClass: GuardaDeVersaoDoCliente },
      { provide: APP_GUARD, useClass: GuardaDeLimite },
      { provide: APP_GUARD, useClass: GuardaDeAcesso },
      { provide: APP_FILTER, useClass: FiltroDeProblemas },
    ];
    return {
      module: AppModule,
      controllers: [
        AuthController,
        FerramentasDeIaController,
        AdminController,
        CalendarioController,
        TabelaPrazosController,
        RamosDasClassesController,
        PainelDaCapturaController,
        PrazosController,
        AtosDaTaxonomiaController,
        CompromissosController,
        DashboardController,
        BuscaController,
        AgendaController,
        RelatoriosController,
        AgendaPessoalController,
        HistoricoController,
        EnviosController,
        ConferenciasController,
        CienciaController,
        AssistenteController,
        CuradoriaDaClassificacaoController,
        RegrasDaClassificacaoController,
        TermosController,
        DocumentosLegaisController,
        PrivacidadeController,
        PublicacoesController,
        CapturaController,
        CadastroController,
        ProcessosController,
        NotificacoesController,
        SaudeController,
        SondasController,
        OpenApiController,
        WebhooksController,
        IntegracoesController,
        WebhooksDeSaidaController,
        EquipeController,
        ...(opcoes.controllersExtras ?? []),
      ],
      providers: provedores,
    };
  }
}
