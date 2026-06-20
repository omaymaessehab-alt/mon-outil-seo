-- GEO Analyzer — Schéma PostgreSQL
-- Pour une base existante, exécuter : ALTER TABLE recommandation ADD COLUMN IF NOT EXISTS action_concrete TEXT;

CREATE TABLE IF NOT EXISTS analyses (
    id_analyse    SERIAL PRIMARY KEY,
    url_analysee  TEXT NOT NULL,
    date_analyse  TIMESTAMP DEFAULT CURRENT_TIMESTAMP,
    score_global  INTEGER DEFAULT 0,
    statut        VARCHAR(20) DEFAULT 'en_cours'
                  CHECK (statut IN ('en_cours', 'terminee', 'erreur')),
    titre_page    TEXT,
    description_meta TEXT,
    created_at    TIMESTAMP DEFAULT CURRENT_TIMESTAMP
);

CREATE TABLE IF NOT EXISTS score_llm (
    id_score      SERIAL PRIMARY KEY,
    id_analyse    INTEGER REFERENCES analyses(id_analyse) ON DELETE CASCADE,
    llm_type      VARCHAR(50) NOT NULL
                  CHECK (llm_type IN ('chatgpt', 'gemini', 'perplexity')),
    score_valeur  INTEGER NOT NULL CHECK (score_valeur >= 0 AND score_valeur <= 100),
    details_json  JSONB,
    created_at    TIMESTAMP DEFAULT CURRENT_TIMESTAMP
);

CREATE TABLE IF NOT EXISTS score_axe (
    id_axe_score  SERIAL PRIMARY KEY,
    id_analyse    INTEGER REFERENCES analyses(id_analyse) ON DELETE CASCADE,
    axe_type      VARCHAR(50) NOT NULL
                  CHECK (axe_type IN ('citations', 'autorite', 'fraicheur', 'schema', 'eeat')),
    score_valeur  INTEGER NOT NULL CHECK (score_valeur >= 0 AND score_valeur <= 100),
    details       TEXT,
    signaux_detectes JSONB,
    created_at    TIMESTAMP DEFAULT CURRENT_TIMESTAMP
);

CREATE TABLE IF NOT EXISTS recommandation (
    id_reco         SERIAL PRIMARY KEY,
    id_analyse      INTEGER REFERENCES analyses(id_analyse) ON DELETE CASCADE,
    priorite        VARCHAR(20) NOT NULL
                    CHECK (priorite IN ('faible', 'moyenne', 'elevee')),
    titre           TEXT NOT NULL,
    description     TEXT NOT NULL,
    action_concrete TEXT,
    impact_estime   VARCHAR(20) CHECK (impact_estime IN ('faible', 'moyen', 'eleve')),
    axe_concerne    VARCHAR(50),
    ordre           INTEGER DEFAULT 1,
    created_at      TIMESTAMP DEFAULT CURRENT_TIMESTAMP
);

CREATE TABLE IF NOT EXISTS mot_cle (
    id_mot_cle    SERIAL PRIMARY KEY,
    id_analyse    INTEGER REFERENCES analyses(id_analyse) ON DELETE CASCADE,
    mot_cle       VARCHAR(255) NOT NULL,
    frequence     INTEGER DEFAULT 1,
    pertinence    NUMERIC(4,2) DEFAULT 0.5,
    created_at    TIMESTAMP DEFAULT CURRENT_TIMESTAMP
);

CREATE INDEX IF NOT EXISTS idx_analyse_url   ON analyses(url_analysee);
CREATE INDEX IF NOT EXISTS idx_analyse_date  ON analyses(date_analyse DESC);
CREATE INDEX IF NOT EXISTS idx_score_llm_a   ON score_llm(id_analyse);
CREATE INDEX IF NOT EXISTS idx_score_axe_a   ON score_axe(id_analyse);
CREATE INDEX IF NOT EXISTS idx_reco_analyse  ON recommandation(id_analyse);
CREATE INDEX IF NOT EXISTS idx_mot_cle_a     ON mot_cle(id_analyse);
