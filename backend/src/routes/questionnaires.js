const express = require('express');
const { body, param } = require('express-validator');
const validate = require('../middleware/validate');
const { requireAdmin } = require('../middleware/auth');
const { asyncHandler } = require('../middleware/errors');

const COLUMNS = ['text_lequel', 'text_nom', 'tel', 'fax', 'email', 'text_sug'];

const idRule = param('id').isInt({ min: 1 }).withMessage('Identifiant invalide').toInt();

const questRules = [
  body('text_nom').trim().notEmpty().withMessage('Le nom est obligatoire').isLength({ max: 255 }),
  body('email').trim().isEmail().withMessage('Adresse e-mail invalide'),
  body('tel').optional({ values: 'falsy' }).matches(/^\+?[0-9 ]{8,20}$/).withMessage('Téléphone invalide'),
  body('fax').optional({ values: 'falsy' }).matches(/^\+?[0-9 ]{8,20}$/).withMessage('Fax invalide'),
  body('text_lequel').optional({ values: 'falsy' }).trim().isLength({ max: 1000 }),
  body('text_sug').optional({ values: 'falsy' }).trim().isLength({ max: 2000 }),
];

const values = (b) => COLUMNS.map((c) => (b[c] === '' || b[c] === undefined ? null : b[c]));

/** Satisfaction questionnaires filled in by host companies. */
module.exports = (db) => {
  const router = express.Router();

  router.post('/', questRules, validate, asyncHandler(async (req, res) => {
    const [result] = await db.execute(
      `INSERT INTO quest (${COLUMNS.join(', ')}) VALUES (${COLUMNS.map(() => '?').join(', ')})`,
      values(req.body),
    );
    res.status(201).json({ message: 'Questionnaire enregistré', data: { id: result.insertId } });
  }));

  router.get('/', requireAdmin, asyncHandler(async (req, res) => {
    const [rows] = await db.execute('SELECT * FROM quest ORDER BY id DESC');
    res.json({ message: 'Liste des questionnaires', data: rows });
  }));

  router.get('/:id', requireAdmin, idRule, validate, asyncHandler(async (req, res) => {
    const [rows] = await db.execute('SELECT * FROM quest WHERE id = ?', [req.params.id]);
    if (rows.length === 0) {
      return res.status(404).json({ message: 'Questionnaire introuvable' });
    }
    return res.json({ message: 'Questionnaire', data: rows });
  }));

  router.put('/:id', requireAdmin, idRule, questRules, validate, asyncHandler(async (req, res) => {
    const [result] = await db.execute(
      `UPDATE quest SET ${COLUMNS.map((c) => `${c} = ?`).join(', ')} WHERE id = ?`,
      [...values(req.body), req.params.id],
    );
    if (result.affectedRows === 0) {
      return res.status(404).json({ message: 'Questionnaire introuvable' });
    }
    return res.json({ message: 'Questionnaire mis à jour' });
  }));

  router.delete('/:id', requireAdmin, idRule, validate, asyncHandler(async (req, res) => {
    const [result] = await db.execute('DELETE FROM quest WHERE id = ?', [req.params.id]);
    if (result.affectedRows === 0) {
      return res.status(404).json({ message: 'Questionnaire introuvable' });
    }
    return res.json({ message: 'Questionnaire supprimé' });
  }));

  return router;
};
