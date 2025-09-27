import { getPool } from "../config/database.js";

export const createReview = async ({ bookId, userId, rating, comment }) => {
  const pool = getPool();
  const result = await pool.query(
    `INSERT INTO reviews (book_id, user_id, rating, comment) 
     VALUES ($1, $2, $3, $4) 
     RETURNING *`,
    [bookId, userId, rating, comment]
  );

  return {
    id: result.rows[0].id,
    bookId: result.rows[0].book_id,
    userId: result.rows[0].user_id,
    rating: result.rows[0].rating,
    comment: result.rows[0].comment,
    createdAt: result.rows[0].created_at,
    updatedAt: result.rows[0].updated_at,
  };
};

export const findReviewById = async (id) => {
  const pool = getPool();
  const result = await pool.query(
    `SELECT r.*, u.username as user_username, b.title as book_title
     FROM reviews r 
     LEFT JOIN users u ON r.user_id = u.id 
     LEFT JOIN books b ON r.book_id = b.id 
     WHERE r.id = $1`,
    [id]
  );

  if (result.rows.length === 0) return null;

  return {
    id: result.rows[0].id,
    bookId: result.rows[0].book_id,
    userId: result.rows[0].user_id,
    rating: result.rows[0].rating,
    comment: result.rows[0].comment,
    createdAt: result.rows[0].created_at,
    updatedAt: result.rows[0].updated_at,
    user: { username: result.rows[0].user_username },
    book: { title: result.rows[0].book_title },
  };
};

export const findReviewByBookAndUser = async (bookId, userId) => {
  const pool = getPool();
  const result = await pool.query(
    `SELECT * FROM reviews WHERE book_id = $1 AND user_id = $2`,
    [bookId, userId]
  );

  if (result.rows.length === 0) return null;

  return {
    id: result.rows[0].id,
    bookId: result.rows[0].book_id,
    userId: result.rows[0].user_id,
    rating: result.rows[0].rating,
    comment: result.rows[0].comment,
    createdAt: result.rows[0].created_at,
    updatedAt: result.rows[0].updated_at,
  };
};

export const findReviewsByBookId = async (
  bookId,
  { page = 1, limit = 5 } = {}
) => {
  const pool = getPool();
  const offset = (page - 1) * limit;

  const countResult = await pool.query(
    `SELECT COUNT(*) FROM reviews WHERE book_id = $1`,
    [bookId]
  );
  const total = parseInt(countResult.rows[0].count);

  const result = await pool.query(
    `SELECT r.*, u.username as user_username
     FROM reviews r 
     LEFT JOIN users u ON r.user_id = u.id 
     WHERE r.book_id = $1
     ORDER BY r.created_at DESC 
     LIMIT $2 OFFSET $3`,
    [bookId, limit, offset]
  );

  const reviews = result.rows.map((row) => ({
    id: row.id,
    bookId: row.book_id,
    userId: row.user_id,
    rating: row.rating,
    comment: row.comment,
    createdAt: row.created_at,
    updatedAt: row.updated_at,
    user: { username: row.user_username },
  }));

  return { reviews, total };
};

export const updateReview = async (id, { rating, comment }) => {
  const pool = getPool();
  const updateFields = [];
  const values = [];

  if (rating !== undefined) {
    updateFields.push(`rating = $${updateFields.length + 1}`);
    values.push(rating);
  }

  if (comment !== undefined) {
    updateFields.push(`comment = $${updateFields.length + 1}`);
    values.push(comment);
  }

  updateFields.push(`updated_at = CURRENT_TIMESTAMP`);
  values.push(id);
  const whereClause = `WHERE id = $${values.length}`;

  const result = await pool.query(
    `UPDATE reviews 
     SET ${updateFields.join(", ")}
     ${whereClause}
     RETURNING *`,
    values
  );

  if (result.rows.length === 0) return null;

  return {
    id: result.rows[0].id,
    bookId: result.rows[0].book_id,
    userId: result.rows[0].user_id,
    rating: result.rows[0].rating,
    comment: result.rows[0].comment,
    createdAt: result.rows[0].created_at,
    updatedAt: result.rows[0].updated_at,
  };
};

export const deleteReview = async (id) => {
  const pool = getPool();
  const result = await pool.query(
    `DELETE FROM reviews WHERE id = $1 RETURNING book_id`,
    [id]
  );

  return result.rows.length > 0 ? result.rows[0].book_id : null;
};
