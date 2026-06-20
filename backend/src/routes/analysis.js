const express = require('express');
const { body, param, validationResult } = require('express-validator');
const analysisController = require('../controllers/analysisController');

const router = express.Router();

const validate = (req, res, next) => {
  const errors = validationResult(req);
  if (!errors.isEmpty()) return res.status(400).json({ errors: errors.array() });
  next();
};

const validId = [param('id').isInt({ min: 1 }).withMessage('ID invalide')];

router.post(
  '/analyze',
  [
    body('url')
      .trim()
      .isURL({ protocols: ['http', 'https'], require_protocol: true })
      .withMessage('URL invalide. Fournissez une URL complète (http:// ou https://)'),
  ],
  validate,
  analysisController.startAnalysis
);

router.get('/analyses', analysisController.listAnalyses);

router.get('/analysis/:id', validId, validate, analysisController.getAnalysis);

router.delete('/analyses/:id', validId, validate, analysisController.deleteAnalysis);

module.exports = router;
