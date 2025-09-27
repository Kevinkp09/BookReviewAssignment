import {
  createBook,
  getAllBooks,
  getBookById,
  findBookByIsbn,
} from "../repositories/Book.js";
import { findReviewsByBookId } from "../repositories/Review.js";
import { bookSchema } from "../validation/schemas.js";

export const addBook = async (req, res) => {
  try {
    const validation = bookSchema.safeParse(req.body);
    if (!validation.success) {
      return res.status(400).json({
        error: validation.error.errors[0].message,
      });
    }

    const { isbn } = validation.data;
    const isbnExists = await findBookByIsbn(isbn);
    if (isbnExists) {
      return res.status(400).json({
        error: "ISBN number should be unique",
      });
    }

    const bookData = {
      ...validation.data,
      addedBy: req.user.id,
    };

    const book = await createBook(bookData);
    const bookWithUser = await getBookById(book.id);

    res.status(201).json({
      message: "Book added successfully",
      book: bookWithUser,
    });
  } catch (error) {
    console.error("Add book error:", error);

    res.status(500).json({ error: "Server error while adding book" });
  }
};

export const getBooksController = async (req, res) => {
  try {
    const page = parseInt(req.query.page) || 1;
    const limit = parseInt(req.query.limit) || 10;
    const author = req.query.author;
    const genre = req.query.genre;

    const { books, total } = await getAllBooks({ page, limit, author, genre });

    res.json({
      books,
      pagination: {
        currentPage: page,
        totalPages: Math.ceil(total / limit),
        totalBooks: total,
        hasNextPage: page < Math.ceil(total / limit),
        hasPrevPage: page > 1,
      },
    });
  } catch (error) {
    console.error("Get books error:", error);
    res.status(500).json({ error: "Server error while fetching books" });
  }
};

export const getBookByIdController = async (req, res) => {
  try {
    const book = await getBookById(req.params.id);

    if (!book) {
      return res.status(404).json({ error: "Book not found" });
    }

    const page = parseInt(req.query.page) || 1;
    const limit = parseInt(req.query.limit) || 5;

    const { reviews, total: totalReviews } = await findReviewsByBookId(
      book.id,
      { page, limit }
    );

    res.json({
      book,
      reviews,
      reviewsPagination: {
        currentPage: page,
        totalPages: Math.ceil(totalReviews / limit),
        totalReviews,
        hasNextPage: page < Math.ceil(totalReviews / limit),
        hasPrevPage: page > 1,
      },
    });
  } catch (error) {
    console.error("Get book by ID error:", error);
    res.status(500).json({ error: "Server error while fetching book details" });
  }
};
