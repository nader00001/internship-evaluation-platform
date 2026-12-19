// Creates (or resets) an administrator with a bcrypt-hashed password.
// Usage: ADMIN_EMAIL=admin@example.com ADMIN_PASSWORD='ChangeMe123' npm run create-admin
const bcrypt = require('bcryptjs');
const db = require('../src/db');

async function main() {
  const { ADMIN_EMAIL: email, ADMIN_PASSWORD: password } = process.env;
  if (!email || !password || password.length < 8) {
    console.error('Définissez ADMIN_EMAIL et ADMIN_PASSWORD (8 caractères minimum).');
    process.exit(1);
  }

  const hash = await bcrypt.hash(password, 10);
  await db.execute(
    'INSERT INTO admin (adress, mdps) VALUES (?, ?) ON DUPLICATE KEY UPDATE mdps = VALUES(mdps)',
    [email.toLowerCase(), hash],
  );
  console.log(`Administrateur prêt : ${email}`);
  await db.end();
}

main().catch(async (err) => {
  console.error(err.message);
  await db.end();
  process.exit(1);
});
