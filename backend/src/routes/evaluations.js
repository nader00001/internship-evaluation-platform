const express = require('express');
const { body, param } = require('express-validator');
const validate = require('../middleware/validate');
const { requireAdmin } = require('../middleware/auth');
const { asyncHandler } = require('../middleware/errors');

const idRule = param('id').isInt({ min: 1 }).withMessage('Identifiant invalide').toInt();
const noteRule = body('note').isFloat({ min: 0, max: 20 }).withMessage('La note doit être comprise entre 0 et 20').toFloat();

/** Evaluations given to interns (score out of 20). */
module.exports = (db) => {
  const router = express.Router();

  router.post(
    '/',
    noteRule,
    body('user_id').optional({ values: 'null' }).isInt({ min: 1 }).withMessage('Stagiaire invalide').toInt(),
    validate,
    asyncHandler(async (req, res) => {
      const [result] = await db.execute('INSERT INTO eval (note, user_id) VALUES (?, ?)', [
        req.body.note,
        req.body.user_id ?? null,
      ]);
      res.status(201).json({ message: 'Évaluation enregistrée', data: { id: result.insertId } });
    }),
  );

  router.get('/', requireAdmin, asyncHandler(async (req, res) => {
    const [rows] = await db.execute('SELECT * FROM eval ORDER BY id DESC');
    res.json({ message: 'Liste des évaluations', data: rows });
  }));

  router.get('/:id', requireAdmin, idRule, validate, asyncHandler(async (req, res) => {
    const [rows] = await db.execute('SELECT * FROM eval WHERE id = ?', [req.params.id]);
    if (rows.length === 0) {
      return res.status(404).json({ message: 'Évaluation introuvable' });
    }
    return res.json({ message: 'Évaluation', data: rows });
  }));

  router.put('/:id', requireAdmin, idRule, noteRule, validate, asyncHandler(async (req, res) => {
    const [result] = await db.execute('UPDATE eval SET note = ? WHERE id = ?', [req.body.note, req.params.id]);
    if (result.affectedRows === 0) {
      return res.status(404).json({ message: 'Évaluation introuvable' });
    }
    return res.json({ message: 'Évaluation mise à jour' });
  }));

  router.delete('/:id', requireAdmin, idRule, validate, asyncHandler(async (req, res) => {
    const [result] = await db.execute('DELETE FROM eval WHERE id = ?', [req.params.id]);
    if (result.affectedRows === 0) {
      return res.status(404).json({ message: 'Évaluation introuvable' });
    }
    return res.json({ message: 'Évaluation supprimée' });
  }));

  return router;
};
