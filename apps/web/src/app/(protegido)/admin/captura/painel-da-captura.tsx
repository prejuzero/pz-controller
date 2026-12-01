'use client';

import {
  Botao,
  Campo,
  EstadoCarregando,
  EstadoVazio,
  Selecao,
  SeloStatus,
  TabelaDados,
  type ColunaTabela,
} from '@pz/ui';
import { useTranslations } from 'next-intl';
import { useState } from 'react';

import { useAgendaDaCaptura, useExecucoesDaCaptura } from '../../../../api/hooks';
import { formatarDataCivil, formatarInstante } from '../../../../i18n/formatar';

import type { FiltrosDaCaptura } from '../../../../api/admin';
import type { ExecucoesDaCaptura } from '@pz/contracts';

type Execucao = ExecucoesDaCaptura['itens'][number];

const TOM = {
  entregue: 'sucesso',
  'ja-entregue': 'neutro',
  'alvo-inexistente': 'alerta',
  falha: 'perigo',
} as const;
const SITUACOES = ['entregue', 'ja-entregue', 'alvo-inexistente', 'falha'] as const;
const ORIGENS = ['agendada', 'buscar-agora'] as const;

/**
 * Painel da PrejuZero (PZ-373): toda busca executada pela captura e o agendamento. Só a
 * administração da plataforma vê (admin:filas); atualiza a cada 30 s.
 */
export function PainelDaCaptura() {
  const t = useTranslations('admin.captura');
  const [situacao, setSituacao] = useState<string | undefined>(undefined);
  const [origem, setOrigem] = useState<string | undefined>(undefined);
  const [valor, setValor] = useState('');
  const situacaoEscolhida = SITUACOES.find((s) => s === situacao);
  const origemEscolhida = ORIGENS.find((o) => o === origem);
  const filtros: FiltrosDaCaptura = {
    ...(situacaoEscolhida === undefined ? {} : { situacao: situacaoEscolhida }),
    ...(origemEscolhida === undefined ? {} : { origem: origemEscolhida }),
    ...(valor.trim() === '' ? {} : { valor: valor.trim() }),
  };
  const agenda = useAgendaDaCaptura();
  const execucoes = useExecucoesDaCaptura(filtros);

  const colunas: ColunaTabela<Execucao>[] = [
    {
      id: 'iniciadaEm',
      header: t('colunas.iniciadaEm'),
      cell: ({ row }) => formatarInstante(row.original.iniciadaEm),
    },
    {
      id: 'alvo',
      header: t('colunas.alvo'),
      cell: ({ row }) =>
        t('alvoDe', { tipo: t(`tipos.${row.original.tipo}`), valor: row.original.valor }),
    },
    {
      id: 'origem',
      header: t('colunas.origem'),
      cell: ({ row }) => t(`origens.${row.original.origem}`),
    },
    {
      id: 'janela',
      header: t('colunas.janela'),
      cell: ({ row }) =>
        t('janelaDe', {
          inicio: formatarDataCivil(row.original.janelaInicio),
          fim: formatarDataCivil(row.original.janelaFim),
        }),
    },
    {
      id: 'situacao',
      header: t('colunas.situacao'),
      cell: ({ row }) => (
        <SeloStatus tom={TOM[row.original.situacao]}>
          {t(`situacoes.${row.original.situacao}`)}
        </SeloStatus>
      ),
    },
    {
      id: 'publicacoes',
      header: t('colunas.publicacoes'),
      cell: ({ row }) => row.original.publicacoes ?? '—',
    },
    {
      id: 'tenants',
      header: t('colunas.tenants'),
      cell: ({ row }) => row.original.tenants ?? '—',
    },
    {
      id: 'duracao',
      header: t('colunas.duracao'),
      cell: ({ row }) =>
        t('segundos', {
          segundos: Math.max(
            0,
            Math.round(
              (Date.parse(row.original.concluidaEm) - Date.parse(row.original.iniciadaEm)) / 1000,
            ),
          ),
        }),
    },
    { id: 'erro', header: t('colunas.erro'), cell: ({ row }) => row.original.erro ?? '—' },
  ];

  return (
    <div className="space-y-6">
      <p className="max-w-3xl text-sm text-texto-suave">{t('descricao')}</p>
      {agenda.data === undefined ? (
        <EstadoCarregando />
      ) : (
        <dl className="grid gap-3 sm:grid-cols-3 lg:grid-cols-6">
          <Indicador rotulo={t('agenda.fonte')}>
            <SeloStatus tom={agenda.data.fonte.situacao === 'degradada' ? 'perigo' : 'sucesso'}>
              {t(`fonte.${agenda.data.fonte.situacao}`)}
            </SeloStatus>
          </Indicador>
          <Indicador rotulo={t('agenda.proximaRodada')}>
            {agenda.data.fonte.proximaRodada === null
              ? '—'
              : formatarInstante(agenda.data.fonte.proximaRodada)}
          </Indicador>
          <Indicador rotulo={t('agenda.alvosAtivos')}>{agenda.data.alvosAtivos}</Indicador>
          <Indicador rotulo={t('agenda.alvosEmRecuo')}>{agenda.data.alvosEmRecuo}</Indicador>
          <Indicador rotulo={t('agenda.execucoes24h')}>
            {agenda.data.execucoesNasUltimas24h}
          </Indicador>
          <Indicador rotulo={t('agenda.falhas24h')}>{agenda.data.falhasNasUltimas24h}</Indicador>
        </dl>
      )}
      <div className="grid max-w-3xl gap-3 sm:grid-cols-3">
        <Selecao
          rotulo={t('filtros.situacao')}
          opcoes={SITUACOES.map((s) => ({ valor: s, rotulo: t(`situacoes.${s}`) }))}
          valor={situacao}
          aoMudar={setSituacao}
        />
        <Selecao
          rotulo={t('filtros.origem')}
          opcoes={ORIGENS.map((o) => ({ valor: o, rotulo: t(`origens.${o}`) }))}
          valor={origem}
          aoMudar={setOrigem}
        />
        <Campo
          rotulo={t('filtros.valor')}
          value={valor}
          onChange={(e) => {
            setValor(e.target.value);
          }}
        />
      </div>
      {execucoes.data === undefined ? (
        <EstadoCarregando />
      ) : (
        <TabelaDados
          titulo={t('titulo')}
          colunas={colunas}
          dados={execucoes.data.pages.flatMap((pagina) => pagina.itens)}
          idLinha={(e) => e.id}
          vazio={<EstadoVazio descricao={t('vazio')} />}
        />
      )}
      {execucoes.hasNextPage ? (
        <Botao
          variante="secundaria"
          carregando={execucoes.isFetchingNextPage}
          onClick={() => {
            void execucoes.fetchNextPage();
          }}
        >
          {t('carregarMais')}
        </Botao>
      ) : null}
    </div>
  );
}

function Indicador({ rotulo, children }: { rotulo: string; children: React.ReactNode }) {
  return (
    <div className="rounded-md border border-borda p-3">
      <dt className="text-xs text-texto-suave">{rotulo}</dt>
      <dd className="mt-1 font-semibold">{children}</dd>
    </div>
  );
}
