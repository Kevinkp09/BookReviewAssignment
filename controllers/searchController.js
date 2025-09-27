import { searchBooks as searchBooksModel } from "../repositories/Book.js";

export const searchBooks = async (req, res) => {
  try {
    const { q, page = 1, limit = 10 } = req.query;

    if (!q || q.trim() === "") {
      return res.status(400).json({ error: "Search query is required" });
    }

    const pageNum = parseInt(page);
    const limitNum = parseInt(limit);

    const { books, total } = await searchBooksModel({
      query: q,
      page: pageNum,
      limit: limitNum,
    });

    res.json({
      query: q,
      books,
      pagination: {
        currentPage: pageNum,
        totalPages: Math.ceil(total / limitNum),
        totalResults: total,
        hasNextPage: pageNum < Math.ceil(total / limitNum),
        hasPrevPage: pageNum > 1,
      },
    });
  } catch (error) {
    console.error("Search error:", error);
    res.status(500).json({ error: "Server error while searching books" });
  }
};
