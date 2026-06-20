const pool = require('../db/connection');
const { runPythonAnalysis } = require('../services/pythonRunner');

const startAnalysis = async (req, res) => {
  const { url } = req.body;

  let analyseId;
  try {
    const r = await pool.query(
      `INSERT INTO analyses (url_analysee, statut) VALUES ($1, 'en_cours') RETURNING id_analyse`,
      [url]
    );
    analyseId = r.rows[0].id_analyse;
  } catch (err) {
    return res.status(500).json({ error: 'Impossible de créer l\'analyse', details: err.message });
  }

  res.json({ analyseId, status: 'en_cours' });

  runPythonAnalysis(url)
    .then((data) => saveResults(analyseId, data))
    .catch(async (err) => {
      console.error('Erreur analyse:', err.message);
      const msg = err.message.replace(/Python exit \d+: /, '').slice(0, 500);
      await pool.query(
        `UPDATE analyses SET statut = 'erreur', titre_page = $2 WHERE id_analyse = $1`,
        [analyseId, msg]
      );
    });
};

const saveResults = async (analyseId, data) => {
  const client = await pool.connect();
  try {
    await client.query('BEGIN');

    const axesValues = Object.values(data.scores.axes);
    const scoreGlobal = Math.round(axesValues.reduce((a, b) => a + b, 0) / axesValues.length);

    await client.query(
      `UPDATE analyses
          SET score_global = $1, statut = 'terminee',
              titre_page = $2, description_meta = $3
        WHERE id_analyse = $4`,
      [scoreGlobal, data.meta.title, data.meta.description, analyseId]
    );

    for (const [llm, val] of Object.entries(data.scores.llms)) {
      await client.query(
        `INSERT INTO score_llm (id_analyse, llm_type, score_valeur, details_json)
         VALUES ($1, $2, $3, $4)`,
        [analyseId, llm, val.valeur, JSON.stringify(val.details)]
      );
    }

    for (const [axe, score] of Object.entries(data.scores.axes)) {
      await client.query(
        `INSERT INTO score_axe (id_analyse, axe_type, score_valeur, details, signaux_detectes)
         VALUES ($1, $2, $3, $4, $5)`,
        [analyseId, axe, score, data.details[axe] || '', JSON.stringify(data.signaux[axe] || {})]
      );
    }

    for (let i = 0; i < data.recommandations.length; i++) {
      const r = data.recommandations[i];
      await client.query(
        `INSERT INTO recommandation
           (id_analyse, priorite, titre, description, action_concrete, impact_estime, axe_concerne, ordre)
         VALUES ($1, $2, $3, $4, $5, $6, $7, $8)`,
        [analyseId, r.priorite, r.titre, r.description, r.action_concrete || null, r.impact, r.axe, i + 1]
      );
    }

    for (const kw of data.mots_cles) {
      await client.query(
        `INSERT INTO mot_cle (id_analyse, mot_cle, frequence, pertinence)
         VALUES ($1, $2, $3, $4)`,
        [analyseId, kw.mot, kw.frequence, kw.pertinence]
      );
    }

    await client.query('COMMIT');
  } catch (err) {
    await client.query('ROLLBACK');
    throw err;
  } finally {
    client.release();
  }
};

const getAnalysis = async (req, res) => {
  const { id } = req.params;
  try {
    const analyseRes = await pool.query(`SELECT * FROM analyses WHERE id_analyse = $1`, [id]);
    if (!analyseRes.rows.length) return res.status(404).json({ error: 'Analyse introuvable' });

    const [llms, axes, recos, kws] = await Promise.all([
      pool.query(`SELECT * FROM score_llm  WHERE id_analyse = $1 ORDER BY llm_type`, [id]),
      pool.query(`SELECT * FROM score_axe  WHERE id_analyse = $1 ORDER BY axe_type`, [id]),
      pool.query(`SELECT * FROM recommandation WHERE id_analyse = $1 ORDER BY ordre`, [id]),
      pool.query(`SELECT * FROM mot_cle   WHERE id_analyse = $1 ORDER BY pertinence DESC LIMIT 20`, [id]),
    ]);

    res.json({
      analyse:       analyseRes.rows[0],
      scores:        { llms: llms.rows, axes: axes.rows },
      recommandations: recos.rows,
      mots_cles:     kws.rows,
    });
  } catch (err) {
    res.status(500).json({ error: 'Erreur récupération analyse', details: err.message });
  }
};

const listAnalyses = async (_req, res) => {
  try {
    const result = await pool.query(
      `SELECT
         a.id_analyse, a.url_analysee, a.date_analyse, a.score_global, a.statut, a.titre_page,
         json_object_agg(sl.llm_type, sl.score_valeur)
           FILTER (WHERE sl.llm_type IS NOT NULL) AS llm_scores
       FROM analyses a
       LEFT JOIN score_llm sl ON sl.id_analyse = a.id_analyse
       GROUP BY a.id_analyse
       ORDER BY a.date_analyse DESC
       LIMIT 50`
    );
    res.json({ analyses: result.rows });
  } catch (err) {
    res.status(500).json({ error: 'Erreur chargement historique', details: err.message });
  }
};

const deleteAnalysis = async (req, res) => {
  const { id } = req.params;
  try {
    const r = await pool.query(
      'DELETE FROM analyses WHERE id_analyse = $1 RETURNING id_analyse',
      [id]
    );
    if (!r.rowCount) return res.status(404).json({ error: 'Analyse introuvable' });
    res.json({ success: true, deleted: parseInt(id) });
  } catch (err) {
    res.status(500).json({ error: 'Erreur suppression analyse', details: err.message });
  }
};

module.exports = { startAnalysis, getAnalysis, listAnalyses, deleteAnalysis };
