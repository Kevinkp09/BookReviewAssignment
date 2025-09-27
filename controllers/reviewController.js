import {
  createReview,
  findReviewById,
  findReviewByBookAndUser,
  updateReview,
  deleteReview,
} from "../repositories/Review.js";
import { getBookById, updateBookRating } from "../repositories/Book.js";
import { reviewSchema, updateReviewSchema } from "../validation/schemas.js";

export const submitReview = async (req, res) => {
  try {
    const validation = reviewSchema.safeParse(req.body);
    if (!validation.success) {
      return res.status(400).json({
        error: validation.error.errors[0].message,
      });
    }

    const bookId = req.params.id;

    const book = await getBookById(bookId);
    if (!book) {
      return res.status(404).json({ error: "Book not found" });
    }

    const existingReview = await findReviewByBookAndUser(bookId, req.user.id);

    if (existingReview) {
      return res.status(400).json({
        error:
          "You have already reviewed this book. You can update your review.",
      });
    }

    const review = await createReview({
      bookId: bookId,
      userId: req.user.id,
      rating: validation.data.rating,
      comment: validation.data.comment,
    });

    await updateBookRating(bookId);

    const reviewWithUser = await findReviewById(review.id);

    res.status(201).json({
      message: "Review submitted successfully",
      review: reviewWithUser,
    });
  } catch (error) {
    console.error("Submit review error:", error);
    res.status(500).json({ error: "Server error while submitting review" });
  }
};

export const updateReviewController = async (req, res) => {
  try {
    const validation = updateReviewSchema.safeParse(req.body);
    if (!validation.success) {
      return res.status(400).json({
        error: validation.error.errors[0].message,
      });
    }

    const review = await findReviewById(req.params.id);

    if (!review) {
      return res.status(404).json({ error: "Review not found" });
    }

    if (review.userId !== req.user.id) {
      return res
        .status(403)
        .json({ error: "You can only update your own reviews" });
    }

    const updatedReview = await updateReview(req.params.id, {
      rating: validation.data.rating,
      comment: validation.data.comment,
    });

    await updateBookRating(review.bookId);
    const reviewWithUser = await findReviewById(req.params.id);

    res.json({
      message: "Review updated successfully",
      review: reviewWithUser,
    });
  } catch (error) {
    console.error("Update review error:", error);
    res.status(500).json({ error: "Server error while updating review" });
  }
};

export const deleteReviewController = async (req, res) => {
  try {
    const review = await findReviewById(req.params.id);

    if (!review) {
      return res.status(404).json({ error: "Review not found" });
    }

    if (review.userId !== req.user.id) {
      return res
        .status(403)
        .json({ error: "You can only delete your own reviews" });
    }

    const bookId = review.bookId;
    await deleteReview(req.params.id);
    await updateBookRating(bookId);

    res.json({
      message: "Review deleted successfully",
    });
  } catch (error) {
    console.error("Delete review error:", error);

    res.status(500).json({ error: "Server error while deleting review" });
  }
};
