import express from "express";
import auth from "../middleware/auth.js";
import {
  submitReview,
  updateReviewController,
  deleteReviewController,
} from "../controllers/reviewController.js";

const router = express.Router();
router.post("/books/:id/reviews", auth, submitReview);
router.put("/reviews/:id", auth, updateReviewController);
router.delete("/reviews/:id", auth, deleteReviewController);

export default router;
