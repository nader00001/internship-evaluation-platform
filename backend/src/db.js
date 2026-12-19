const mysql = require('mysql2/promise');
const config = require('./config');

/**
 * Connection pool. Every query in the routes goes through `pool.execute(sql, params)`,
 * i.e. prepared statements: user input is never concatenated into SQL.
 */
const pool = mysql.createPool({
  ...config.db,
  waitForConnections: true,
  connectionLimit: 10,
  dateStrings: true,
});

module.exports = pool;
