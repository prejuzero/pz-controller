'use client';

import { useInfiniteQuery, useMutation, useQuery, useQueryClient } from '@tanstack/react-query';
import { createContext, useContext } from 'react';

import { permite, type Exigencia } from '../permissoes';

import { consultasAdmin, mutacoesAdmin, type FiltrosDaCaptura } from './admin';
import { consultasBusca, type FiltrosDaTela } from './busca';
import { consultasCadastro, mutacoesCadastro } from './cadastro';
import { consultasCalendario, mutacoesCalendario } from './calendario';
import { consultasCaptura, mutacoesCaptura } from './captura';
import { mutacoesCiencia } from './ciencia';
import {
  consultasCuradoriaClassificacao,
  mutacoesCuradoriaClassificacao,
} from './curadoria-classificacao';
import { consultasEquipe, mutacoesEquipe } from './equipe';
import { consultasHistorico } from './historico';
import {
  consultasIntegracoes,
  mutacoesIntegracoes,
  type PedidoDeAutorizacaoOAuth,
} from './integracoes';
import { consultasNotificacoes, mutacaoEnvioPorEmail, mutacoesNotificacoes } from './notificacoes';
import {
  consultasPrazos,
  mutacoesPrazos,
  type ConsultaDaAgenda,
  type FiltroDaLista,
  type FiltroDoDashboard,
} from './prazos';
import { consultasPrivacidade, mutacoesPrivacidade } from './privacidade';
import { consultasProcessos, mutacoesProcessos, type FiltrosProcessos } from './processos';
import { consultasPublicacoes, mutacoesPublicacoes, type FiltrosPublicacoes } from './publicacoes';
import { consultasRelatorios, mutacoesRelatorios } from './relatorios';
import { consultasSessao, mutacoesSessao } from './sessao';
import {
  consultasTabelaPrazos,
  mutacoesRamosDasClasses,
  mutacoesRegras,
  mutacoesTabelaPrazos,
} from './tabela-prazos';

import type { ClienteApi } from './cliente';

export const ContextoApi = createContext<ClienteApi | null>(null);

export function useApi(): ClienteApi {
  const api = useContext(ContextoApi);
  if (api === null) throw new Error('useApi fora do <Provedores>.');
  return api;
}

function useMutacoesSessao() {
  return mutacoesSessao(useApi(), useQueryClient());
}

export function useSessao() {
  return useQuery(consultasSessao(useApi()).atual());
}

/** Permissões efetivas da sessão; `undefined` enquanto a sessão carrega. */
export function usePermissoes(): readonly string[] | undefined {
  return useSessao().data?.permissoes;
}

/** `undefined` enquanto a sessão carrega: nem mostra a ação nem o aviso de acesso negado. */
export function usePermissao(exigencia: Exigencia): boolean | undefined {
  const permissoes = usePermissoes();
  return permissoes === undefined ? undefined : permite(permissoes, exigencia);
}

export function useAcessos() {
  return useQuery(consultasSessao(useApi()).acessos());
}

export function useDispositivos() {
  return useQuery(consultasSessao(useApi()).dispositivos());
}

export const useEntrar = () => useMutation(useMutacoesSessao().entrar);
export const useVerificarSegundoFator = () =>
  useMutation(useMutacoesSessao().verificarSegundoFator);
export const useConfigurarSegundoFator = () =>
  useMutation(useMutacoesSessao().configurarSegundoFator);
export const useAtivarSegundoFator = () => useMutation(useMutacoesSessao().ativarSegundoFator);
export const useSolicitarRedefinicao = () => useMutation(useMutacoesSessao().solicitarRedefinicao);
export const useRedefinirSenha = () => useMutation(useMutacoesSessao().redefinirSenha);
export const useRevogarDispositivo = () => useMutation(useMutacoesSessao().revogarDispositivo);
export const useSair = () => useMutation(useMutacoesSessao().sair);

function useMutacoesPrivacidade() {
  return mutacoesPrivacidade(useApi(), useQueryClient());
}

export const useDocumentosVigentes = () => useQuery(consultasPrivacidade(useApi()).vigentes());
export const useTermosPendentes = () => useQuery(consultasPrivacidade(useApi()).pendentes());
export const useAceites = () => useQuery(consultasPrivacidade(useApi()).aceites());
export const useExportacao = (id: string) =>
  useQuery(consultasPrivacidade(useApi()).exportacao(id));
export const useEncerramento = () => useQuery(consultasPrivacidade(useApi()).encerramento());
export const useAceitarTermos = () => useMutation(useMutacoesPrivacidade().aceitar);
export const useVersoesDosDocumentos = () => useQuery(consultasPrivacidade(useApi()).versoes());
export const usePublicarDocumento = () => useMutation(useMutacoesPrivacidade().publicar);
export const useExportarDados = () => useMutation(useMutacoesPrivacidade().exportar);
export const useEncerrarConta = () => useMutation(useMutacoesPrivacidade().encerrar);
export const useCancelarEncerramento = () =>
  useMutation(useMutacoesPrivacidade().cancelarEncerramento);

function useMutacoesTabelaPrazos() {
  return mutacoesTabelaPrazos(useApi(), useQueryClient());
}

export const useTiposDeAto = () => useQuery(consultasTabelaPrazos(useApi()).tiposDeAto());
export const useRegrasDeClassificacao = () => useQuery(consultasTabelaPrazos(useApi()).regras());
export const useRevisaoManual = () =>
  useQuery(consultasCuradoriaClassificacao(useApi()).revisaoManual());
export const useCasosCandidatos = () =>
  useQuery(consultasCuradoriaClassificacao(useApi()).candidatosPendentes());
const useMutacoesCuradoria = () => mutacoesCuradoriaClassificacao(useApi(), useQueryClient());
export const useDecidirCaso = () => useMutation(useMutacoesCuradoria().decidir);
export const useExportarCasos = () => useMutation(useMutacoesCuradoria().exportar);
function useMutacoesRegras() {
  return mutacoesRegras(useApi(), useQueryClient());
}
export const useProporRegra = () => useMutation(useMutacoesRegras().propor);
export const useAtivarRegra = () => useMutation(useMutacoesRegras().ativar);
export const useRetirarRegra = () => useMutation(useMutacoesRegras().retirar);
export const useRamosDasClasses = () => useQuery(consultasTabelaPrazos(useApi()).ramosDasClasses());
function useMutacoesRamos() {
  return mutacoesRamosDasClasses(useApi(), useQueryClient());
}
export const useProporRamoDaClasse = () => useMutation(useMutacoesRamos().propor);
export const useAprovarRamoDaClasse = () => useMutation(useMutacoesRamos().aprovar);
export const useVersoesDaTabela = () => useQuery(consultasTabelaPrazos(useApi()).versoes());
export const useCadastrarTipoDeAto = () => useMutation(useMutacoesTabelaPrazos().cadastrarTipo);
export const useProporVersao = () => useMutation(useMutacoesTabelaPrazos().propor);
export const useImportarTabelaDePrazos = () => useMutation(useMutacoesTabelaPrazos().importar);
export const useAprovarVersao = () => useMutation(useMutacoesTabelaPrazos().aprovar);
export const useAprovarVersoesEmLote = () => useMutation(useMutacoesTabelaPrazos().aprovarEmLote);

function useMutacoesCalendario() {
  return mutacoesCalendario(useApi(), useQueryClient());
}

export const useCalendarioGlobal = (ano: number) =>
  useQuery(consultasCalendario(useApi()).global(ano));
/** Sem tribunal (número ainda incompleto), não consulta. */
export const useComarcas = (tribunal: string | null) =>
  useQuery({
    ...consultasCalendario(useApi()).comarcas(tribunal ?? ''),
    enabled: tribunal !== null && tribunal !== '',
  });
export const useFeriadosLocais = (ano: number) =>
  useQuery(consultasCalendario(useApi()).locais(ano));
export const useProporEvento = () => useMutation(useMutacoesCalendario().propor);
export const useAprovarEvento = () => useMutation(useMutacoesCalendario().aprovar);
export const useAprovarEventosEmLote = () => useMutation(useMutacoesCalendario().aprovarEmLote);
export const useRevogarEvento = () => useMutation(useMutacoesCalendario().revogar);
export const useImportarCalendario = () => useMutation(useMutacoesCalendario().importar);
export const useCadastrarFeriadoLocal = () => useMutation(useMutacoesCalendario().cadastrarLocal);
export const useRevogarFeriadoLocal = () => useMutation(useMutacoesCalendario().revogarLocal);

function useMutacoesCadastro() {
  return mutacoesCadastro(useApi(), useQueryClient());
}

export const usePerfil = () => useQuery(consultasCadastro(useApi()).perfil());

/** Avisos de entrega da faixa do topo (HU30); só com a sessão completa (`conta:gerir`). */
export const usePreferenciasDeNotificacao = () =>
  useQuery(consultasNotificacoes(useApi()).preferencias());
export const useSalvarPreferencias = () =>
  useMutation(mutacoesNotificacoes(useApi(), useQueryClient()).salvarPreferencias);

export function useAvisosDeEntrega() {
  const habilitado = usePermissao('conta:gerir') === true;
  return useQuery({ ...consultasNotificacoes(useApi()).avisos(), enabled: habilitado });
}
export const useCadastrar = () => useMutation(useMutacoesCadastro().cadastrar);
export const useVerificarEmail = () => useMutation(useMutacoesCadastro().verificarEmail);
export const useAtualizarPerfil = () => useMutation(useMutacoesCadastro().atualizarPerfil);
export const useAdicionarOab = () => useMutation(useMutacoesCadastro().adicionarOab);
export const useRemoverOab = () => useMutation(useMutacoesCadastro().removerOab);

function useMutacoesProcessos() {
  return mutacoesProcessos(useApi(), useQueryClient());
}

export const useProcessos = (filtros: FiltrosProcessos) =>
  useInfiniteQuery(consultasProcessos(useApi()).lista(filtros));
export const useProcesso = (id: string) => useQuery(consultasProcessos(useApi()).detalhe(id));
export const useClientes = () => useQuery(consultasProcessos(useApi()).clientes());
export const useEquipe = () => useQuery(consultasProcessos(useApi()).equipe());
export const useCadastrarProcesso = () => useMutation(useMutacoesProcessos().cadastrar);
export const useImportarProcessos = () => useMutation(useMutacoesProcessos().importar);
export const useNomesMonitorados = () => useQuery(consultasProcessos(useApi()).nomesMonitorados());
export const useAdicionarNomeMonitorado = () => useMutation(useMutacoesProcessos().adicionarNome);
export const useRemoverNomeMonitorado = () => useMutation(useMutacoesProcessos().removerNome);
export const useImportacaoDeProcessos = (id: string | null) => {
  const consultas = consultasProcessos(useApi());
  return useQuery({ ...consultas.importacao(id ?? ''), enabled: id !== null });
};
/** Atualiza a lista de processos depois que o worker conclui a importação. */
export const useAoConcluirImportacao = () => useMutacoesProcessos().importacaoConcluida;
export const useAtualizarProcesso = () => useMutation(useMutacoesProcessos().atualizar);
export const useAlterarCobertura = () => useMutation(useMutacoesProcessos().alterarCobertura);
export const useConferencias = () => useQuery(consultasProcessos(useApi()).conferencias());
export const useRegistrarConferencia = () =>
  useMutation(useMutacoesProcessos().registrarConferencia);
export const useCadastrarCliente = () => useMutation(useMutacoesProcessos().cadastrarCliente);
export const useAtualizarCliente = () => useMutation(useMutacoesProcessos().atualizarCliente);
export const useRemoverCliente = () => useMutation(useMutacoesProcessos().removerCliente);

export const usePublicacoes = (filtros: FiltrosPublicacoes) =>
  useInfiniteQuery(consultasPublicacoes(useApi()).lista(filtros));
export const usePublicacao = (id: string) => useQuery(consultasPublicacoes(useApi()).detalhe(id));
export const useResumoDaPublicacao = (id: string) =>
  useQuery(consultasPublicacoes(useApi()).resumo(id));
export const useMarcarPublicacaoLida = () =>
  useMutation(mutacoesPublicacoes(useApi(), useQueryClient()).marcarLida);
export const useConferirPublicacao = () =>
  useMutation(mutacoesPublicacoes(useApi(), useQueryClient()).conferir);

/** Status da captura (HU19): faixa do topo e página de cobertura; só com `publicacoes:ler`. */
export const useBuscarAgora = () =>
  useMutation(mutacoesCaptura(useApi(), useQueryClient()).buscarAgora);

export function useStatusDaCaptura() {
  const habilitado = usePermissao('publicacoes:ler') === true;
  return useQuery({ ...consultasCaptura(useApi()).status(), enabled: habilitado });
}

function useMutacoesAdmin() {
  return mutacoesAdmin(useApi(), useQueryClient());
}

export const useTenants = () => useInfiniteQuery(consultasAdmin(useApi()).tenants());
export const useIntegracoes = () => useQuery(consultasAdmin(useApi()).integracoes());
export const useResumoDasFilas = () => useQuery(consultasAdmin(useApi()).filas());
export const useExecucoesDaCaptura = (filtros: FiltrosDaCaptura) =>
  useInfiniteQuery(consultasAdmin(useApi()).execucoesDaCaptura(filtros));
export const useAgendaDaCaptura = () => useQuery(consultasAdmin(useApi()).agendaDaCaptura());
export const useRejeicoesDeEmail = () => useInfiniteQuery(consultasAdmin(useApi()).rejeicoes());
export const useAlterarAssinatura = () => useMutation(useMutacoesAdmin().alterarAssinatura);
export const useSuspenderTenant = () => useMutation(useMutacoesAdmin().suspender);
export const useReativarTenant = () => useMutation(useMutacoesAdmin().reativar);
export const useImpersonar = () => useMutation(useMutacoesAdmin().impersonar);

function useMutacoesPrazos() {
  return mutacoesPrazos(useApi(), useQueryClient());
}
export const usePrazos = (filtro: FiltroDaLista, ativa = true) =>
  useInfiniteQuery({ ...consultasPrazos(useApi()).lista(filtro), enabled: ativa });
export const useBuscaDePrazos = (filtros: FiltrosDaTela, ativa: boolean) =>
  useInfiniteQuery({ ...consultasBusca(useApi()).prazos(filtros), enabled: ativa });
export const useBuscaDePublicacoes = (filtros: FiltrosDaTela, ativa: boolean) =>
  useInfiniteQuery({ ...consultasBusca(useApi()).publicacoes(filtros), enabled: ativa });
export const useBuscaRapida = (texto: string) => useQuery(consultasBusca(useApi()).rapida(texto));
const useMutacoesCiencia = () => mutacoesCiencia(useApi(), useQueryClient());
export const useConsultarLinkDeCiencia = () => useMutation(useMutacoesCiencia().consultar);
export const useConfirmarCienciaPeloLink = () =>
  useMutation(useMutacoesCiencia().confirmarPeloLink);
export const useConfirmarCiencia = () => useMutation(useMutacoesCiencia().confirmar);
export const useConfirmarCienciaEmLote = () => useMutation(useMutacoesCiencia().confirmarEmLote);
export const useRegistrarVisualizacao = () => useMutation(useMutacoesCiencia().visualizar);
export const useResumoDoDashboard = (filtro?: FiltroDoDashboard) =>
  useQuery(consultasPrazos(useApi()).resumo(filtro));
/** Contagem de prazos sem ciência para a faixa e o alerta do login (HU34); só com permissão. */
export const useHistoricoDoPrazo = (id: string) =>
  useQuery(consultasHistorico(useApi()).doPrazo(id));
export const useVerificacaoDoHistorico = (codigo: string) =>
  useQuery(consultasHistorico(useApi()).verificacao(codigo));
export const useResumoDaCiencia = (ativa: boolean) =>
  useQuery({ ...consultasPrazos(useApi()).resumo(), enabled: ativa });
export const useLinhaDoTempo = (filtro?: FiltroDoDashboard) =>
  useQuery(consultasPrazos(useApi()).linhaDoTempo(filtro));
export const useProximosPrazos = (filtro?: FiltroDoDashboard) =>
  useQuery(consultasPrazos(useApi()).proximos(filtro));
export const useAgenda = (consulta: ConsultaDaAgenda) =>
  useQuery(consultasPrazos(useApi()).agenda(consulta));
export const usePrazo = (id: string) => useQuery(consultasPrazos(useApi()).detalhe(id));
export const useConfirmarPrazo = () => useMutation(useMutacoesPrazos().confirmar);
export const useCumprirPrazo = () => useMutation(useMutacoesPrazos().cumprir);
export const useCancelarPrazo = () => useMutation(useMutacoesPrazos().cancelar);
export const useDelegarPrazo = () => useMutation(useMutacoesPrazos().delegar);
export const useResponsaveis = () => useQuery(consultasPrazos(useApi()).responsaveis());
export const useAjustarPrazo = () => useMutation(useMutacoesPrazos().ajustar);
export const useSimularAjuste = () => useMutation(useMutacoesPrazos().simular);
export const useAtosDaTaxonomia = () => useQuery(consultasPrazos(useApi()).atos());
export const useCadastrarPrazo = () => useMutation(useMutacoesPrazos().cadastrar);
export const useSimularNovoPrazo = () => useMutation(useMutacoesPrazos().simularNovo);
export const useCompromissos = (de: string, ate: string) =>
  useQuery(consultasPrazos(useApi()).compromissos(de, ate));
export const useAgendarCompromisso = () => useMutation(useMutacoesPrazos().agendar);
export const useCancelarCompromisso = () => useMutation(useMutacoesPrazos().cancelarCompromisso);
export const useAnalisarTexto = () => useMutation(useMutacoesPrazos().analisar);
export const useAnalisarPdf = () => useMutation(useMutacoesPrazos().analisarPdf);
export const useLinkDoDocumento = () => useMutation(useMutacoesPrazos().linkDoDocumento);

/** Relatórios (HU29): lista recente (com nova consulta enquanto houver pendente) e pedido. */
export const useAssinaturaDaAgenda = () =>
  useQuery(consultasRelatorios(useApi()).assinaturaDaAgenda());
export const useAssinarAgenda = () =>
  useMutation(mutacoesRelatorios(useApi(), useQueryClient()).assinarAgenda);
export const useRevogarAgenda = () =>
  useMutation(mutacoesRelatorios(useApi(), useQueryClient()).revogarAgenda);
export const useRelatorios = (ativa = true) =>
  useQuery({ ...consultasRelatorios(useApi()).lista(), enabled: ativa });
export const useSolicitarRelatorio = () =>
  useMutation(mutacoesRelatorios(useApi(), useQueryClient()).solicitar);
export const useEnviarPorEmail = () =>
  useMutation(mutacaoEnvioPorEmail(useApi(), useQueryClient()));
export const useEnviosRecentes = () => useQuery(consultasNotificacoes(useApi()).envios());

function useMutacoesIntegracoes() {
  return mutacoesIntegracoes(useApi(), useQueryClient());
}

// Integrações do escritório (HU49).
export const useEscoposDeIntegracao = () => useQuery(consultasIntegracoes(useApi()).escopos());
export const useClientesDeIntegracao = () => useQuery(consultasIntegracoes(useApi()).clientes());
export const useEventosDeWebhook = () => useQuery(consultasIntegracoes(useApi()).eventos());
export const useWebhooks = () => useQuery(consultasIntegracoes(useApi()).webhooks());
export const useEntregasDeWebhook = () => useQuery(consultasIntegracoes(useApi()).entregas());
export const useRegistrarCliente = () => useMutation(useMutacoesIntegracoes().registrarCliente);
export const useRegistrarApp = () => useMutation(useMutacoesIntegracoes().registrarApp);
export const useDescricaoDaAutorizacao = (pedido: PedidoDeAutorizacaoOAuth) =>
  useQuery(consultasIntegracoes(useApi()).autorizacao(pedido));
export const useAutorizarApp = () => useMutation(useMutacoesIntegracoes().autorizar);
export const useRevogarCliente = () => useMutation(useMutacoesIntegracoes().revogarCliente);
export const useRegistrarWebhook = () => useMutation(useMutacoesIntegracoes().registrarWebhook);
export const useDesativarWebhook = () => useMutation(useMutacoesIntegracoes().desativarWebhook);
export const useTestarWebhook = () => useMutation(useMutacoesIntegracoes().testarWebhook);
export const useReenviarEntrega = () => useMutation(useMutacoesIntegracoes().reenviarEntrega);

function useMutacoesEquipe() {
  return mutacoesEquipe(useApi(), useQueryClient());
}

// Equipe do escritório (HU41).
export const useMembrosDaEquipe = () => useQuery(consultasEquipe(useApi()).equipe());
export const useConvidarMembro = () => useMutation(useMutacoesEquipe().convidar);
export const useCancelarConvite = () => useMutation(useMutacoesEquipe().cancelarConvite);
export const useAlterarPerfis = () => useMutation(useMutacoesEquipe().alterarPerfis);
export const useDesativarMembro = () => useMutation(useMutacoesEquipe().desativar);
export const useDescreverConvite = () => useMutation(useMutacoesEquipe().descreverConvite);
export const useAceitarConvite = () => useMutation(useMutacoesEquipe().aceitarConvite);
