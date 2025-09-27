import { z } from "zod";

export const signupSchema = z.object({
  username: z
    .string()
    .min(3, "Username must be at least 3 characters")
    .max(30, "Username must be at most 30 characters")
    .trim(),
  email: z
    .string()
    .email("Please provide a valid email address")
    .toLowerCase()
    .trim(),
  password: z.string().min(6, "Password must be at least 6 characters"),
});

export const loginSchema = z.object({
  email: z
    .string()
    .email("Please provide a valid email address")
    .toLowerCase()
    .trim(),
  password: z.string().min(1, "Password is required"),
});

export const bookSchema = z.object({
  title: z
    .string()
    .max(200, "Title must be at most 200 characters")
    .trim()
    .min(1, "Title is required"),
  author: z
    .string()
    .max(100, "Author name must be at most 100 characters")
    .trim()
    .min(1, "Author is required"),
  genre: z
    .string()
    .max(50, "Genre must be at most 50 characters")
    .trim()
    .min(1, "Genre is required"),
  description: z
    .string()
    .max(1000, "Description must be at most 1000 characters")
    .trim()
    .min(1, "Description is required"),
  publishedYear: z
    .number()
    .int("Published year must be an integer")
    .min(1000, "Published year must be at least 1000")
    .max(
      new Date().getFullYear() + 1,
      "Published year cannot be in the future"
    ),
  isbn: z
    .string()
    .trim()
    .min(1, "ISBN is required")
    .max(20, "ISBN must be at most 20 characters"),
});

export const reviewSchema = z.object({
  rating: z
    .number()
    .int("Rating must be an integer")
    .min(1, "Rating must be at least 1")
    .max(5, "Rating must be at most 5"),
  comment: z
    .string()
    .max(500, "Comment must be at most 500 characters")
    .trim()
    .min(1, "Comment is required"),
});

export const updateReviewSchema = z.object({
  rating: z
    .number()
    .int("Rating must be an integer")
    .min(1, "Rating must be at least 1")
    .max(5, "Rating must be at most 5")
    .optional(),
  comment: z
    .string()
    .max(500, "Comment must be at most 500 characters")
    .trim()
    .min(1, "Comment cannot be empty")
    .optional(),
});
