import express from "express";
import auth from "../middleware/auth.js";
import {
  addBook,
  getBooksController,
  getBookByIdController,
} from "../controllers/bookController.js";

const router = express.Router();
router.post("/books", auth, addBook);
router.get("/books", getBooksController);
router.get("/books/:id", getBookByIdController);

export default router;
