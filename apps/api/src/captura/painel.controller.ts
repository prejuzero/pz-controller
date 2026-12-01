import { Controller, Get, Inject, Query } from '@nestjs/common';
import { ConsultarPainelDaCaptura } from '@pz/captura';
import { Validacao } from '@pz/kernel';

import { RequerPermissao } from '../http/acesso.js';

import type { ExecucaoDaCaptura as ExecucaoListada } from '@pz/captura';
import type { AgendaDaCaptura, ExecucoesDaCaptura } from '@pz/contracts';
import type { Instant } from '@pz/kernel';

const iso = (instante: Instant | null) => (instante === null ? null : instante.paraIso());

const listada = (e: ExecucaoListada): ExecucoesDaCaptura['itens'][number] => ({
  id: e.id,
  alvoId: e.alvoId,
  tipo: e.tipo,
  valor: e.valor,
  origem: e.origem,
  rodada: e.rodada,
  janelaInicio: e.janela.inicio.paraIso(),
  janelaFim: e.janela.fim.paraIso(),
  iniciadaEm: e.iniciadaEm.paraIso(),
  concluidaEm: e.concluidaEm.paraIso(),
  situacao: e.situacao,
  publicacoes: e.publicacoes,
  tenants: e.tenants,
  erro: e.erro,
});

/** Painel da PrejuZero (PZ-373): execuções e agenda da captura; os escritórios não acessam. */
@Controller('v1/admin/captura')
export class PainelDaCapturaController {
  constructor(
    @Inject(ConsultarPainelDaCaptura) private readonly painel: ConsultarPainelDaCaptura<unknown>,
  ) {}

  @Get('execucoes')
  @RequerPermissao('admin:filas')
  async execucoes(@Query() consulta: unknown): Promise<ExecucoesDaCaptura> {
    const pagina = await this.painel.execucoes(consulta);
    if (pagina === undefined) {
      throw new Validacao([{ campo: 'consulta', mensagem: 'Filtro inválido.' }]);
    }
    return { itens: pagina.itens.map(listada), proximoCursor: pagina.proximoCursor };
  }

  @Get('agenda')
  @RequerPermissao('admin:filas')
  async agenda(): Promise<AgendaDaCaptura> {
    const a = await this.painel.agenda();
    return {
      ...a,
      fonte: {
        id: a.fonte.id,
        situacao: a.fonte.situacao,
        desde: iso(a.fonte.desde),
        proximaRodada: iso(a.fonte.proximaRodada),
      },
    };
  }
}
