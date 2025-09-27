import bcrypt from "bcryptjs";
import { getPool } from "../config/database.js";

export const createUser = async ({ username, email, password }) => {
  const pool = getPool();
  const salt = await bcrypt.genSalt(10);
  const hashedPassword = await bcrypt.hash(password, salt);

  const result = await pool.query(
    `INSERT INTO users (username, email, password) 
     VALUES ($1, $2, $3) 
     RETURNING id, username, email, created_at, updated_at`,
    [username, email, hashedPassword]
  );

  return {
    id: result.rows[0].id,
    username: result.rows[0].username,
    email: result.rows[0].email,
    createdAt: result.rows[0].created_at,
    updatedAt: result.rows[0].updated_at,
  };
};

export const findUserByEmail = async (email) => {
  const pool = getPool();
  const result = await pool.query(
    `SELECT id, username, email, password, created_at, updated_at 
     FROM users WHERE email = $1`,
    [email]
  );

  if (result.rows.length === 0) return null;

  return {
    id: result.rows[0].id,
    username: result.rows[0].username,
    email: result.rows[0].email,
    password: result.rows[0].password,
    createdAt: result.rows[0].created_at,
    updatedAt: result.rows[0].updated_at,
  };
};

export const findUserByEmailOrUsername = async (email, username) => {
  const pool = getPool();
  const result = await pool.query(
    `SELECT id, username, email, created_at, updated_at 
     FROM users WHERE email = $1 OR username = $2`,
    [email, username]
  );

  if (result.rows.length === 0) return null;

  return {
    id: result.rows[0].id,
    username: result.rows[0].username,
    email: result.rows[0].email,
    createdAt: result.rows[0].created_at,
    updatedAt: result.rows[0].updated_at,
  };
};

export const findUserById = async (id) => {
  const pool = getPool();
  const result = await pool.query(
    `SELECT id, username, email, created_at, updated_at 
     FROM users WHERE id = $1`,
    [id]
  );

  if (result.rows.length === 0) return null;

  return {
    id: result.rows[0].id,
    username: result.rows[0].username,
    email: result.rows[0].email,
    createdAt: result.rows[0].created_at,
    updatedAt: result.rows[0].updated_at,
  };
};

export const comparePassword = async (candidatePassword, hashedPassword) => {
  return await bcrypt.compare(candidatePassword, hashedPassword);
};

export const sanitizeUser = (user) => {
  const { password, ...sanitizedUser } = user;
  return sanitizedUser;
};
