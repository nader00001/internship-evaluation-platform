const express = require('express');
const { body, param } = require('express-validator');
const validate = require('../middleware/validate');
const { requireAdmin } = require('../middleware/auth');
const { asyncHandler } = require('../middleware/errors');

const COLUMNS = ['Intitule', 'Nomf', 'date', 'lieu', 'Nomp', 'etabli', 'datef'];

const idRule = param('id').isInt({ min: 1 }).withMessage('Identifiant invalide').toInt();

const stagiaireRules = [
  body('Intitule').trim().notEmpty().withMessage("L'intitulé du stage est obligatoire").isLength({ max: 255 }),
  body('Nomf').trim().notEmpty().withMessage('Le nom du stagiaire est obligatoire').isLength({ max: 255 }),
  body('date').isISO8601().withMessage('Date de début invalide'),
  body('datef').isISO8601().withMessage('Date de fin invalide')
    .custom((datef, { req }) => new Date(datef) >= new Date(req.body.date))
    .withMessage('La date de fin doit être postérieure à la date de début'),
  body('lieu').optional({ values: 'falsy' }).trim().isLength({ max: 255 }),
  body('Nomp').optional({ values: 'falsy' }).trim().isLength({ max: 255 }),
  body('etabli').optional({ values: 'falsy' }).trim().isLength({ max: 255 }),
];

const values = (b) => COLUMNS.map((c) => b[c] ?? null);

/** Internship records ("user" table, kept for compatibility with the existing database). */
module.exports = (db) => {
  const router = express.Router();

  // Interns register their internship publicly; everything else is admin-only.
  router.post('/', stagiaireRules, validate, asyncHandler(async (req, res) => {
    const [result] = await db.execute(
      `INSERT INTO user (${COLUMNS.join(', ')}) VALUES (${COLUMNS.map(() => '?').join(', ')})`,
      values(req.body),
    );
    res.status(201).json({ message: 'Stagiaire enregistré', data: { id: result.insertId } });
  }));

  router.get('/', requireAdmin, asyncHandler(async (req, res) => {
    const [rows] = await db.execute('SELECT * FROM user ORDER BY date DESC');
    res.json({ message: 'Liste des stagiaires', data: rows });
  }));

  router.get('/:id', requireAdmin, idRule, validate, asyncHandler(async (req, res) => {
    const [rows] = await db.execute('SELECT * FROM user WHERE id = ?', [req.params.id]);
    if (rows.length === 0) {
      return res.status(404).json({ message: 'Stagiaire introuvable' });
    }
    return res.json({ message: 'Stagiaire', data: rows });
  }));

  router.put('/:id', requireAdmin, idRule, stagiaireRules, validate, asyncHandler(async (req, res) => {
    const [result] = await db.execute(
      `UPDATE user SET ${COLUMNS.map((c) => `${c} = ?`).join(', ')} WHERE id = ?`,
      [...values(req.body), req.params.id],
    );
    if (result.affectedRows === 0) {
      return res.status(404).json({ message: 'Stagiaire introuvable' });
    }
    return res.json({ message: 'Stagiaire mis à jour' });
  }));

  router.delete('/:id', requireAdmin, idRule, validate, asyncHandler(async (req, res) => {
    const [result] = await db.execute('DELETE FROM user WHERE id = ?', [req.params.id]);
    if (result.affectedRows === 0) {
      return res.status(404).json({ message: 'Stagiaire introuvable' });
    }
    return res.json({ message: 'Stagiaire supprimé' });
  }));

  return router;
};
