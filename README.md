# Book Review API

A RESTful API for a Book Review system built with Node.js, Express.js, and PostgreSQL. This API allows users to register, authenticate, add books, and submit reviews with JWT-based authentication.

## Features

- JWT-based user authentication
- CRUD operations for books and reviews
- User-specific review management (one review per user per book)
- Search functionality for books by title and author
- Pagination support for all list endpoints
- Input validation and error handling
- Automatic average rating calculation

## Tech Stack

- **Backend**: Node.js, Express.js
- **Database**: PostgreSQL with native pg driver
- **Authentication**: JWT (JSON Web Tokens)
- **Validation**: Zod
- **Security**: bcryptjs for password hashing

## Prerequisites

- Node.js (v14 or higher)
- PostgreSQL (v12 or higher)
- npm or yarn

## Installation

1. Install dependencies:

```bash
npm install
```

3. Set up environment variables:

   - Create `.env` file and update with your configurations:
   - `DATABASE_URL`: Your PostgreSQL connection string (e.g., `postgresql://username:password@localhost:5432/book_review_api`)
   - `JWT_SECRET`: A strong secret key for JWT tokens
   - `PORT`: Server port (default: 3000)

4. Run the application:

```bash
# Development mode with nodemon
npm run dev

# Production mode
npm run start
```

The server will start on `http://localhost:3000`

## API Endpoints

### Authentication

#### Register User

```http
POST /api/auth/signup
Content-Type: application/json

{
  "username": "johndoe",
  "email": "john@example.com",
  "password": "password123"
}
```

#### Login User

```http
POST /api/auth/login
Content-Type: application/json

{
  "email": "john@example.com",
  "password": "password123"
}
```

**Response**: Returns JWT token for authenticated requests.

### Books

#### Add New Book (Authenticated)

```http
POST /api/books
Authorization: Bearer <jwt_token>
Content-Type: application/json

{
  "title": "The Great Gatsby",
  "author": "F. Scott Fitzgerald",
  "genre": "Fiction",
  "description": "A classic American novel",
  "publishedYear": 1925,
  "isbn": "978-0-7432-7356-5"
}
```

#### Get All Books

```http
GET /api/books?page=1&limit=10&author=fitzgerald&genre=fiction
```

**Query Parameters:**

- `page`: Page number (default: 1)
- `limit`: Items per page (default: 10)
- `author`: Filter by author (case-insensitive)
- `genre`: Filter by genre (case-insensitive)

#### Get Book Details

```http
GET /api/books/:id?page=1&limit=5
```

Returns book details with average rating and paginated reviews.

### Reviews

#### Submit Review (Authenticated)

```http
POST /api/books/:id/reviews
Authorization: Bearer <jwt_token>
Content-Type: application/json

{
  "rating": 5,
  "comment": "Excellent book! Highly recommended."
}
```

**Note**: One review per user per book allowed.

#### Update Review (Authenticated)

```http
PUT /api/reviews/:id
Authorization: Bearer <jwt_token>
Content-Type: application/json

{
  "rating": 4,
  "comment": "Updated review comment"
}
```

#### Delete Review (Authenticated)

```http
DELETE /api/reviews/:id
Authorization: Bearer <jwt_token>
```

### Search

#### Search Books

```http
GET /api/search?q=gatsby&page=1&limit=10
```

**Query Parameters:**

- `q`: Search query (searches title and author)
- `page`: Page number (default: 1)
- `limit`: Items per page (default: 10)

## Database Schema

The application uses PostgreSQL with the following schema structure:

### Users Table

| Column     | Type         | Constraints                    | Description                    |
|------------|--------------|--------------------------------|--------------------------------|
| id         | SERIAL       | PRIMARY KEY                    | Unique user identifier         |
| username   | VARCHAR(30)  | UNIQUE, NOT NULL               | User's unique username         |
| email      | VARCHAR(255) | UNIQUE, NOT NULL               | User's email address           |
| password   | VARCHAR(255) | NOT NULL                       | Hashed password                |
| created_at | TIMESTAMP    | DEFAULT CURRENT_TIMESTAMP      | Account creation timestamp     |
| updated_at | TIMESTAMP    | DEFAULT CURRENT_TIMESTAMP      | Last update timestamp          |

### Books Table

| Column         | Type         | Constraints                    | Description                    |
|----------------|--------------|--------------------------------|--------------------------------|
| id             | SERIAL       | PRIMARY KEY                    | Unique book identifier         |
| title          | VARCHAR(200) | NOT NULL                       | Book title                     |
| author         | VARCHAR(100) | NOT NULL                       | Book author                    |
| genre          | VARCHAR(50)  | NOT NULL                       | Book genre                     |
| description    | TEXT         | NOT NULL                       | Book description               |
| published_year | INTEGER      | NOT NULL                       | Year of publication            |
| isbn           | VARCHAR(20)  | UNIQUE, NOT NULL               | ISBN number                    |
| added_by       | INTEGER      | FOREIGN KEY → users(id)        | User who added the book        |
| average_rating | DECIMAL(2,1) | DEFAULT 0.0                    | Average rating (0.0 - 5.0)     |
| total_reviews  | INTEGER      | DEFAULT 0                      | Total number of reviews        |
| created_at     | TIMESTAMP    | DEFAULT CURRENT_TIMESTAMP      | Book creation timestamp        |
| updated_at     | TIMESTAMP    | DEFAULT CURRENT_TIMESTAMP      | Last update timestamp          |

### Reviews Table

| Column     | Type         | Constraints                    | Description                    |
|------------|--------------|--------------------------------|--------------------------------|
| id         | SERIAL       | PRIMARY KEY                    | Unique review identifier       |
| book_id    | INTEGER      | FOREIGN KEY → books(id)        | Reference to book being reviewed |
| user_id    | INTEGER      | FOREIGN KEY → users(id)        | Reference to user who reviewed |
| rating     | INTEGER      | NOT NULL, CHECK (1-5)          | Rating from 1 to 5             |
| comment    | TEXT         | NOT NULL                       | Review comment                 |
| created_at | TIMESTAMP    | DEFAULT CURRENT_TIMESTAMP      | Review creation timestamp      |
| updated_at | TIMESTAMP    | DEFAULT CURRENT_TIMESTAMP      | Last update timestamp          |

**Unique Constraint:** `(book_id, user_id)` - Each user can only review a book once

### Relationships

- **users** → **books**: One-to-Many (A user can add multiple books)
- **users** → **reviews**: One-to-Many (A user can write multiple reviews)  
- **books** → **reviews**: One-to-Many (A book can have multiple reviews)

### Indexes

The following indexes are created for optimal performance:

- Full-text search on book titles and authors
- Foreign key indexes on reviews table
- Unique indexes on usernames, emails, and ISBN
## Data Models

### User

```javascript
{
  username: String (required, unique, 3-30 chars),
  email: String (required, unique, valid email),
  password: String (required, min 6 chars, hashed),
  createdAt: Date,
  updatedAt: Date
}
```

### Book

```javascript
{
  title: String (required, max 200 chars),
  author: String (required, max 100 chars),
  genre: String (required, max 50 chars),
  description: String (required, max 1000 chars),
  publishedYear: Number (required, 1000-current year),
  isbn: String (optional, unique),
  addedBy: ObjectId (ref: User),
  averageRating: Number (0-5, auto-calculated),
  totalReviews: Number (auto-calculated),
  createdAt: Date,
  updatedAt: Date
}
```

### Review

```javascript
{
  book: ObjectId (ref: Book),
  user: ObjectId (ref: User),
  rating: Number (required, 1-5),
  comment: String (required, max 500 chars),
  createdAt: Date,
  updatedAt: Date
}
```

## Authentication

The API uses JWT (JSON Web Tokens) for authentication. Include the token in the Authorization header:

```
Authorization: Bearer <your_jwt_token>
```

Tokens are returned upon successful login/registration and expire based on the `JWT_EXPIRES_IN` environment variable.

## Error Handling

The API returns consistent error responses:

```json
{
  "error": "Error message describing what went wrong"
}
```

### Common HTTP Status Codes

- `200`: Success
- `201`: Created successfully
- `400`: Bad request (validation errors)
- `401`: Unauthorized (invalid/missing token)
- `403`: Forbidden (insufficient permissions)
- `404`: Resource not found
- `500`: Internal server error

## Validation Rules

### User Registration

- Username: 3-30 characters, required, unique
- Email: Valid email format, required, unique
- Password: Minimum 6 characters, required

### Book Creation

- Title: Maximum 200 characters, required
- Author: Maximum 100 characters, required
- Genre: Maximum 50 characters, required
- Description: Maximum 1000 characters, required
- Published Year: Between 1000 and current year + 1, required
- ISBN: Optional, must be unique if provided

### Review Submission

- Rating: Integer between 1-5, required
- Comment: Maximum 500 characters, required

## Development

### Project Structure

```
├── server.js              # Main application file
├── repositories/          # Database queries for required action
│   ├── User.js
│   ├── Book.js
│   └── Review.js
├── routes/               # API routes
│   ├── auth.js
│   ├── books.js
│   ├── reviews.js
│   └── search.js
├── middleware/           # Custom middleware
│   └── auth.js
├── validation/           # Input validation schemas
│   └── schemas.js
├── .env                 # Environment variables
├── .gitignore          # Git ignore file
└── package.json        # Dependencies and scripts
```

### Available Scripts

- `npm run start`: Start the server in production mode
- `npm run dev`: Start the server in development mode with nodemon
