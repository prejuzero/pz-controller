// API pública do módulo classificacao (CLAUDE.md, seção 6): outros módulos e as apps só usam o que está aqui.
export { ClassificarPorRegras } from './application/classificar.js';
export type { RepositorioDeRegras } from './application/classificar.js';
export { extrairPrazosCitados, UNIDADES_DE_PRAZO } from './domain/prazo-citado.js';
export type { PrazoCitado, UnidadeDePrazo } from './domain/prazo-citado.js';
export { classificarPorRegras } from './domain/regras.js';
export type { RegraRapida, ResultadoDasRegras } from './domain/regras.js';
export type { Evidencia } from './domain/texto.js';
export { RegrasEmMemoria } from './infra/em-memoria.js';
export { RegrasPostgres } from './infra/regras-postgres.js';
export {
  AnalisarDocumento,
  AnalisarTexto,
  MAXIMO_DO_PDF_BYTES,
  ClassificarPublicacao,
  MAXIMO_DO_TEXTO,
} from './application/classificar-publicacao.js';
export type { DocumentoAnalisado } from './application/classificar-publicacao.js';
export type {
  ClassificadorIa,
  DependenciasDaClassificacao,
  LeitorDeTeor,
  RepositorioDeClassificacoes,
  Taxonomia,
  TipoDaTaxonomia,
} from './application/classificar-publicacao.js';
export { ATO_DESCONHECIDO, CONFIANCA_MINIMA, decidir } from './domain/decisao.js';
export type { Classificacao, RespostaDaIa } from './domain/decisao.js';
export { ClassificacoesPostgres } from './infra/classificacoes-postgres.js';
export {
  INTERVALO_ENTRE_TENTATIVAS_MS,
  LOTE_DAS_FALHAS,
  ReprocessarFalhasDaIa,
} from './application/reprocessar-falhas.js';
export type {
  DependenciasDoReprocessamento,
  RepositorioDeFalhasDaIa,
  ResultadoDoReprocessamento,
} from './application/reprocessar-falhas.js';
export type { ClassificacaoLida } from './infra/classificacoes-postgres.js';
export {
  ClassificadorIaPlataforma,
  SaidaDaClassificacao,
  TAREFA as TAREFA_DE_CLASSIFICACAO,
} from './infra/classificador-ia-plataforma.js';
export { TaxonomiaPostgres } from './infra/taxonomia-postgres.js';
export { ListarRevisaoManual } from './application/fila-de-revisao.js';
export type {
  ConsultaDaRevisaoManual,
  ItemDaRevisaoManual,
  PaginaDaRevisaoManual,
} from './application/fila-de-revisao.js';
export { RevisaoManualEmMemoria } from './infra/fila-de-revisao-em-memoria.js';
export { RevisaoManualPostgres } from './infra/fila-de-revisao-postgres.js';
export {
  DecidirCandidato,
  EntradaDaDecisao,
  ExportarCasosAceitos,
  ListarCandidatos,
  RegistrarCandidatoDeCuradoria,
  STATUS_DO_CANDIDATO,
} from './application/curadoria.js';
export type {
  CasoCandidato,
  CuradorDaClassificacao,
  RepositorioDeCandidatos,
  ResultadoDoRegistro,
  StatusDoCandidato,
} from './application/curadoria.js';
export { CandidatosEmMemoria } from './infra/em-memoria.js';
export { CandidatosPostgres } from './infra/candidatos-postgres.js';
export { ConsultarResumo, ResumirPublicacao } from './application/resumir-publicacao.js';
export type {
  DesfechoDoResumo,
  RepositorioDeResumos,
  Resumidor,
} from './application/resumir-publicacao.js';
export { decidirResumo, trechoLiteral } from './domain/resumo.js';
export type { RespostaDoResumo, Resumo } from './domain/resumo.js';
export {
  ResumidorIaPlataforma,
  SaidaDoResumo,
  TAREFA_DO_RESUMO,
} from './infra/resumidor-ia-plataforma.js';
export { ResumosPostgres } from './infra/resumos-postgres.js';
export type { FalhaDaIa, InstrucaoEmbutida } from './infra/classificador-ia-plataforma.js';
export {
  CuradoriaDasRegras,
  PropostaDeRegra,
  situacoes,
} from './application/curadoria-das-regras.js';
export type {
  CuradorDasRegras,
  RepositorioDaCuradoriaDeRegras,
  SituacaoDaRegra,
  VersaoDaRegra,
} from './application/curadoria-das-regras.js';
export { CuradoriaDeRegrasPostgres } from './infra/regras-postgres.js';
