'use client';

import { Campo } from '@pz/ui';
import { useTranslations } from 'next-intl';
import { useId } from 'react';

import { useComarcas } from '../../../api/hooks';

/**
 * Comarca do processo com as sugestões do cadastro territorial do tribunal: o nome escolhido casa
 * com o município e com os feriados municipais (texto livre continua aceito).
 */
export function CampoComarca({
  tribunal,
  valor,
  aoMudar,
}: {
  tribunal: string | null;
  valor: string;
  aoMudar: (valor: string) => void;
}) {
  const t = useTranslations('processos');
  const lista = useId();
  const comarcas = useComarcas(tribunal);
  const sugestoes = comarcas.data?.itens ?? [];
  return (
    <>
      <Campo
        rotulo={t('comarca')}
        ajuda={sugestoes.length > 0 ? t('comarcaAjuda') : undefined}
        maxLength={200}
        list={sugestoes.length > 0 ? lista : undefined}
        autoComplete="off"
        value={valor}
        onChange={(evento) => {
          aoMudar(evento.target.value);
        }}
      />
      {sugestoes.length > 0 ? (
        <datalist id={lista}>
          {sugestoes.map((c) => (
            <option key={c} value={c} />
          ))}
        </datalist>
      ) : null}
    </>
  );
}
