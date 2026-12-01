-- Registro de cada execução da captura (PZ-373): painel da PrejuZero, sem acesso dos escritórios
-- (permissão admin:filas). Global, sem tenant_id: o alvo é global e a consulta à fonte é uma só.
-- Sem teor nem dado pessoal além do número da OAB ou do processo (valor do alvo).
CREATE TABLE "captura_execucao" (
    "id" UUID NOT NULL,
    "alvo_id" UUID NOT NULL,
    "tipo" "tipo_alvo" NOT NULL,
    "valor" TEXT NOT NULL,
    "origem" TEXT NOT NULL,
    "rodada" TEXT,
    "janela_inicio" DATE NOT NULL,
    "janela_fim" DATE NOT NULL,
    "iniciada_em" TIMESTAMPTZ(6) NOT NULL,
    "concluida_em" TIMESTAMPTZ(6) NOT NULL,
    "situacao" TEXT NOT NULL,
    "publicacoes" INTEGER,
    "tenants" INTEGER,
    "erro" TEXT,
    "criado_em" TIMESTAMPTZ(6) NOT NULL DEFAULT CURRENT_TIMESTAMP,

    CONSTRAINT "captura_execucao_pkey" PRIMARY KEY ("id"),
    CONSTRAINT "captura_execucao_origem" CHECK ("origem" IN ('agendada', 'buscar-agora')),
    CONSTRAINT "captura_execucao_situacao" CHECK ("situacao" IN ('entregue', 'ja-entregue', 'alvo-inexistente', 'falha'))
);

CREATE INDEX "captura_execucao_iniciada_idx" ON "captura_execucao"("iniciada_em" DESC, "id" DESC);
CREATE INDEX "captura_execucao_alvo_idx" ON "captura_execucao"("alvo_id", "iniciada_em" DESC);

-- Só o worker grava (como sistema); a api lê para o painel. Registro de operação: não se altera.
GRANT SELECT ON "captura_execucao" TO pz_app, pz_leitura;
GRANT SELECT, INSERT ON "captura_execucao" TO pz_sistema;
