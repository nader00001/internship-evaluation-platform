const express = require('express');
const bcrypt = require('bcryptjs');
const jwt = require('jsonwebtoken');
const { body } = require('express-validator');
const config = require('../config');
const validate = require('../middleware/validate');
const { asyncHandler } = require('../middleware/errors');

/**
 * Admin authentication. The password check happens on the server against a bcrypt hash;
 * admin records are never sent to the browser.
 */
module.exports = (db) => {
  const router = express.Router();

  router.post(
    '/login',
    body('adress').trim().toLowerCase().isEmail().withMessage('Adresse e-mail invalide'),
    body('mdps').isString().notEmpty().withMessage('Mot de passe obligatoire'),
    validate,
    asyncHandler(async (req, res) => {
      const [rows] = await db.execute('SELECT id, adress, mdps FROM admin WHERE adress = ?', [req.body.adress]);
      const admin = rows[0];

      if (!admin || !(await bcrypt.compare(req.body.mdps, admin.mdps))) {
        return res.status(401).json({ message: 'Adresse ou mot de passe incorrect' });
      }

      const token = jwt.sign({ sub: admin.id, email: admin.adress }, config.jwt.secret, {
        expiresIn: config.jwt.expiresIn,
      });
      return res.json({ message: 'Connexion réussie', token });
    }),
  );

  return router;
};
