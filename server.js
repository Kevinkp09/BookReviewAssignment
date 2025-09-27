import dotenv from "dotenv";
dotenv.config();

import express from "express";
import cors from "cors";
import { initDatabase } from "./config/database.js";

import authRoutes from "./routes/auth.js";
import bookRoutes from "./routes/books.js";
import reviewRoutes from "./routes/reviews.js";
import searchRoutes from "./routes/search.js";

const app = express();

app.use(cors());
app.use(express.json());
const apiRouter = express.Router();
apiRouter.use("/auth", authRoutes);
apiRouter.use(bookRoutes);
apiRouter.use(reviewRoutes);
apiRouter.use(searchRoutes);

app.use("/api", apiRouter);

app.get("/", (req, res) => {
  res.json({ message: "Book Review API is running!" });
});

// 404 handler
app.use("*", (req, res) => {
  res.status(404).json({ error: "Route not found" });
});

// Database initialization and server startup
const startServer = async () => {
  try {
    await initDatabase();
    console.log("PostgreSQL connected and tables initialized");

    const PORT = process.env.PORT || 3000;
    app.listen(PORT, () => {
      console.log(`Server is running on port ${PORT}`);
    });
  } catch (error) {
    console.error("Failed to start server:", error);
    process.exit(1);
  }
};

startServer();

export default app;
