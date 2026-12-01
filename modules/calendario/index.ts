// API pública do módulo calendario (CLAUDE.md, seção 6): outros módulos e as apps só usam o que está aqui.
export {
  AprovarEventoDoCalendario,
  CadastrarFeriadoLocal,
  ConsultarAnosSemCalendario,
  ConsultarCalendario,
  ConsultarDiasNaoUteis,
  ConsultarDiasNaoUteisDoProcesso,
  EntradaDiasNaoUteis,
  EntradaDiasNaoUteisDoProcesso,
  EntradaDoEvento,
  EntradaRevogacao,
  InvalidarCacheDoCalendario,
  MAXIMO_DIAS_POR_CONSULTA,
  ProporEventoDoCalendario,
  RevogarEventoDoCalendario,
  RevogarFeriadoLocal,
} from './application/calendario.js';
export type {
  AutorEmAcao,
  DiasNaoUteisDoProcesso,
  EventoGlobalListado,
  EventoListado,
  FeriadoLocalListado,
} from './application/calendario.js';
export {
  COLUNAS_DO_CSV,
  EntradaImportacao,
  ImportarCalendario,
  lerCsv,
  MAXIMO_DE_LINHAS,
} from './application/importacao.js';
export type { LinhaDaPrevia, ResultadoDaImportacao } from './application/importacao.js';
export type {
  AlteracaoDoCalendario,
  CacheDeDiasNaoUteis,
  FiltroDoCalendario,
  LocalizadorDeProcesso,
  RepositorioDeEventosGlobais,
  RepositorioDeFeriadosLocais,
} from './application/portas.js';
export { diasNaoUteis } from './domain/dias-nao-uteis.js';
export type { DiaNaoUtil, Jurisdicao } from './domain/dias-nao-uteis.js';
export { FUSO_DE_BRASILIA, fusoDoJuizo } from './domain/fuso-do-juizo.js';
export type { FusoDoJuizo } from './domain/fuso-do-juizo.js';
export {
  comarcasDoTribunal,
  jurisdicaoDoProcesso,
  LACUNAS_DA_JURISDICAO,
} from './domain/jurisdicao-do-processo.js';
export type {
  JurisdicaoResolvida,
  LacunaDaJurisdicao,
  LocalDoProcesso,
} from './domain/jurisdicao-do-processo.js';
export { ABRANGENCIAS, TIPOS_DE_EVENTO } from './domain/evento.js';
export type { Abrangencia, Autor, CalendarioAlterado, TipoDeEvento } from './domain/evento.js';
export { EventosGlobaisEmMemoria, FeriadosLocaisEmMemoria } from './infra/em-memoria.js';
export { CacheDeDiasNaoUteisRedis } from './infra/cache-redis.js';
export { EventosGlobaisPostgres, FeriadosLocaisPostgres } from './infra/calendario-postgres.js';
