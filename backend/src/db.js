import mysql from 'mysql2/promise';
import dotenv from 'dotenv';

dotenv.config();

const pool = mysql.createPool({
  host: process.env.MYSQL_HOST || 'localhost',
  user: process.env.MYSQL_USER || 'root',
  password: process.env.MYSQL_PASSWORD || '',
  database: process.env.MYSQL_DATABASE || 'atm_db',
  waitForConnections: true,
  connectionLimit: 10,
  queueLimit: 0,
});

export async function runInTransaction(operationsFn) {
  const connection = await pool.getConnection();
  try {
    await connection.beginTransaction();
    const result = await operationsFn(connection);
    await connection.commit();
    return result;
  } catch (err) {
    await connection.rollback();
    throw err;
  } finally {
    connection.release();
  }
}

export async function run(sql, params = [], conn) {
  const connection = conn || (await pool.getConnection());
  try {
    const [result] = await connection.execute(sql, params);
    return result;
  } finally {
    if (!conn) connection.release();
  }
}

export async function get(sql, params = [], conn) {
  const connection = conn || (await pool.getConnection());
  try {
    const [rows] = await connection.execute(sql, params);
    return Array.isArray(rows) ? rows[0] : rows;
  } finally {
    if (!conn) connection.release();
  }
}

export async function all(sql, params = [], conn) {
  const connection = conn || (await pool.getConnection());
  try {
    const [rows] = await connection.execute(sql, params);
    return rows;
  } finally {
    if (!conn) connection.release();
  }
}


