import { getPool } from "../config/database.js";

export const findBookByIsbn = async (isbn) => {
  const pool = getPool();
  const result = await pool.query(`SELECT id FROM books WHERE isbn = $1`, [
    isbn,
  ]);

  return result.rows.length > 0;
};

export const createBook = async (bookData) => {
  const { title, author, genre, description, publishedYear, isbn, addedBy } =
    bookData;

  const pool = getPool();
  const result = await pool.query(
    `INSERT INTO books (title, author, genre, description, published_year, isbn, added_by) 
     VALUES ($1, $2, $3, $4, $5, $6, $7) 
     RETURNING *`,
    [title, author, genre, description, publishedYear, isbn, addedBy]
  );

  return {
    id: result.rows[0].id,
    title: result.rows[0].title,
    author: result.rows[0].author,
    genre: result.rows[0].genre,
    description: result.rows[0].description,
    publishedYear: result.rows[0].published_year,
    isbn: result.rows[0].isbn,
    addedBy: result.rows[0].added_by,
    averageRating: parseFloat(result.rows[0].average_rating) || 0,
    totalReviews: result.rows[0].total_reviews || 0,
    createdAt: result.rows[0].created_at,
    updatedAt: result.rows[0].updated_at,
  };
};

export const getAllBooks = async ({
  page = 1,
  limit = 10,
  author,
  genre,
} = {}) => {
  const pool = getPool();
  const offset = (page - 1) * limit;
  let whereClause = "";
  let params = [];
  let paramCount = 0;

  if (author || genre) {
    const conditions = [];
    if (author) {
      paramCount++;
      conditions.push(`author ILIKE $${paramCount}`);
      params.push(`%${author}%`);
    }
    if (genre) {
      paramCount++;
      conditions.push(`genre ILIKE $${paramCount}`);
      params.push(`%${genre}%`);
    }
    whereClause = `WHERE ${conditions.join(" AND ")}`;
  }

  const countResult = await pool.query(
    `SELECT COUNT(*) FROM books ${whereClause}`,
    params
  );
  const total = parseInt(countResult.rows[0].count);

  params.push(limit, offset);
  const result = await pool.query(
    `SELECT b.*, u.username as added_by_username 
     FROM books b 
     LEFT JOIN users u ON b.added_by = u.id 
     ${whereClause}
     ORDER BY b.created_at DESC 
     LIMIT $${paramCount + 1} OFFSET $${paramCount + 2}`,
    params
  );

  const books = result.rows.map((row) => ({
    id: row.id,
    title: row.title,
    author: row.author,
    genre: row.genre,
    description: row.description,
    publishedYear: row.published_year,
    isbn: row.isbn,
    addedBy: row.added_by,
    averageRating: parseFloat(row.average_rating) || 0,
    totalReviews: row.total_reviews || 0,
    createdAt: row.created_at,
    updatedAt: row.updated_at,
    addedByUser: { username: row.added_by_username },
  }));

  return { books, total };
};

export const getBookById = async (id) => {
  const pool = getPool();
  const result = await pool.query(
    `SELECT b.*, u.username as added_by_username, u.email as added_by_email
     FROM books b 
     LEFT JOIN users u ON b.added_by = u.id 
     WHERE b.id = $1`,
    [id]
  );

  if (result.rows.length === 0) return null;

  return {
    id: result.rows[0].id,
    title: result.rows[0].title,
    author: result.rows[0].author,
    genre: result.rows[0].genre,
    description: result.rows[0].description,
    publishedYear: result.rows[0].published_year,
    isbn: result.rows[0].isbn,
    addedBy: result.rows[0].added_by,
    averageRating: parseFloat(result.rows[0].average_rating) || 0,
    totalReviews: result.rows[0].total_reviews || 0,
    createdAt: result.rows[0].created_at,
    updatedAt: result.rows[0].updated_at,
    addedByUser: {
      username: result.rows[0].added_by_username,
      email: result.rows[0].added_by_email,
    },
  };
};

export const updateBookRating = async (bookId) => {
  const pool = getPool();
  const result = await pool.query(
    `UPDATE books 
     SET average_rating = (
       SELECT COALESCE(ROUND(AVG(rating)::numeric, 1), 0) 
       FROM reviews WHERE book_id = $1
     ),
     total_reviews = (
       SELECT COUNT(*) FROM reviews WHERE book_id = $1
     )
     WHERE id = $1
     RETURNING average_rating, total_reviews`,
    [bookId]
  );

  return result.rows[0];
};

export const searchBooks = async ({ query, page = 1, limit = 10 } = {}) => {
  const pool = getPool();
  const offset = (page - 1) * limit;

  // Get total count
  const countResult = await pool.query(
    `SELECT COUNT(*) FROM books 
     WHERE title ILIKE $1 OR author ILIKE $1`,
    [`%${query}%`]
  );
  const total = parseInt(countResult.rows[0].count);

  // Get books with search
  const result = await pool.query(
    `SELECT b.*, u.username as added_by_username 
     FROM books b 
     LEFT JOIN users u ON b.added_by = u.id 
     WHERE b.title ILIKE $1 OR b.author ILIKE $1
     ORDER BY 
       CASE 
         WHEN b.title ILIKE $1 THEN 1 
         WHEN b.author ILIKE $1 THEN 2 
         ELSE 3 
       END,
       b.created_at DESC 
     LIMIT $2 OFFSET $3`,
    [`%${query}%`, limit, offset]
  );

  const books = result.rows.map((row) => ({
    id: row.id,
    title: row.title,
    author: row.author,
    genre: row.genre,
    description: row.description,
    publishedYear: row.published_year,
    isbn: row.isbn,
    addedBy: row.added_by,
    averageRating: parseFloat(row.average_rating) || 0,
    totalReviews: row.total_reviews || 0,
    createdAt: row.created_at,
    updatedAt: row.updated_at,
    addedByUser: { username: row.added_by_username },
  }));

  return { books, total };
};
