# Book Management REST API

A simple REST API for managing books built with Node.js and Express.js. This project demonstrates CRUD operations using an in-memory JavaScript array for data storage.

## Project Overview

This API provides endpoints to create, read, update, and delete book records. It's designed as a learning project to understand REST API concepts, Express.js routing, middleware, error handling, and testing.

## Project Objectives

- Build a RESTful API using Node.js and Express.js
- Implement all CRUD operations (Create, Read, Update, Delete)
- Use in-memory storage (no database required)
- Follow REST conventions and proper HTTP status codes
- Implement input validation and error handling
- Write automated tests
- Create Postman collection for manual testing
- Document the API thoroughly

## Technology Stack

- **Node.js** - JavaScript runtime
- **Express.js** - Web framework for Node.js
- **JavaScript (ES6+)** - Programming language
- **Node.js Built-in Test Runner** - Automated testing
- **Postman** - API testing and documentation
- **Git & GitHub** - Version control

## Project Folder Structure

```
book-management-api/
│
├── src/
│   ├── data/
│   │   └── books.js          # In-memory data store and helper functions
│   │
│   ├── routes/
│   │   └── books.js          # Book routes (GET, POST, PUT, DELETE)
│   │
│   ├── middleware/
│   │   ├── errorHandler.js   # Centralized error handling
│   │   └── notFound.js       # 404 route handler
│   │
│   ├── app.js                # Express application setup
│   └── server.js             # Server entry point
│
├── tests/
│   └── books.test.js         # Automated tests
│
├── postman/
│   └── Book-Management-API.postman_collection.json  # Postman collection
│
├── .gitignore                # Git ignore file
├── package.json              # Project metadata and dependencies
├── package-lock.json         # Locked dependency versions
└── README.md                 # This file
```

## Installation Instructions

### Prerequisites

- Node.js (version 18 or higher recommended)
- npm (comes with Node.js)

### Steps

1. **Clone or navigate to the project directory**
   ```bash
   cd book-management-api
   ```

2. **Install dependencies**
   ```bash
   npm install
   ```

3. **Start the server**
   ```bash
   npm start
   ```

4. **For development (auto-restart on changes)**
   ```bash
   npm run dev
   ```

The server will start on `http://localhost:3000` by default.

You can change the port by setting the `PORT` environment variable:
```bash
PORT=4000 npm start
```

## How to Run the Server

### Production Mode
```bash
npm start
```

### Development Mode (with auto-reload)
```bash
npm run dev
```

### Run Tests
```bash
npm test
```

## API Endpoint Documentation

### Base URL
```
http://localhost:3000
```

### Endpoints

#### 1. Health Check
- **GET** `/health`
- Check if the server is running

#### 2. Get All Books
- **GET** `/books`
- Retrieve all books

#### 3. Get Book by ID
- **GET** `/books/:id`
- Retrieve a single book by its ID

#### 4. Create Book
- **POST** `/books`
- Add a new book

#### 5. Update Book
- **PUT** `/books/:id`
- Update an existing book

#### 6. Delete Book
- **DELETE** `/books/:id`
- Delete a book by ID

---

### Request/Response Examples

#### Health Check
**GET** `/health`

**Response (200 OK)**
```json
{
  "success": true,
  "message": "Server is running",
  "timestamp": "2026-12-17T10:30:00.000Z"
}
```

#### Get All Books
**GET** `/books`

**Response (200 OK)**
```json
{
  "success": true,
  "count": 3,
  "data": [
    {
      "id": 1,
      "title": "Atomic Habits",
      "author": "James Clear"
    },
    {
      "id": 2,
      "title": "The Psychology of Money",
      "author": "Morgan Housel"
    },
    {
      "id": 3,
      "title": "Deep Work",
      "author": "Cal Newport"
    }
  ]
}
```

#### Get Book by ID
**GET** `/books/1`

**Response (200 OK)**
```json
{
  "success": true,
  "data": {
    "id": 1,
    "title": "Atomic Habits",
    "author": "James Clear"
  }
}
```

**Response (404 Not Found)**
```json
{
  "error": "Not found",
  "message": "Book with ID 999 does not exist"
}
```

#### Create Book
**POST** `/books`

**Request Body**
```json
{
  "title": "The 7 Habits of Highly Effective People",
  "author": "Stephen Covey"
}
```

**Response (201 Created)**
```json
{
  "success": true,
  "message": "Book created successfully",
  "data": {
    "id": 4,
    "title": "The 7 Habits of Highly Effective People",
    "author": "Stephen Covey"
  }
}
```

**Response (400 Bad Request) - Missing Title**
```json
{
  "error": "Validation failed",
  "message": "Title is required and must be a non-empty string"
}
```

#### Update Book
**PUT** `/books/1`

**Request Body**
```json
{
  "title": "Atomic Habits (Updated Edition)",
  "author": "James Clear"
}
```

**Response (200 OK)**
```json
{
  "success": true,
  "message": "Book updated successfully",
  "data": {
    "id": 1,
    "title": "Atomic Habits (Updated Edition)",
    "author": "James Clear"
  }
}
```

#### Delete Book
**DELETE** `/books/1`

**Response (200 OK)**
```json
{
  "success": true,
  "message": "Book deleted successfully"
}
```

---

### HTTP Status Codes

| Code | Description | Usage |
|------|-------------|-------|
| 200 | OK | Successful GET, PUT, DELETE |
| 201 | Created | Successful POST |
| 400 | Bad Request | Invalid input, validation errors, malformed JSON |
| 404 | Not Found | Resource doesn't exist, route not found |
| 500 | Internal Server Error | Unexpected server errors |

---

### Error Response Format

All error responses follow this format:
```json
{
  "error": "Error type",
  "message": "Descriptive error message"
}
```

---

## How to Test with Postman

### Import the Collection

1. Open Postman
2. Click **Import** button
3. Select the file: `postman/Book-Management-API.postman_collection.json`
4. The collection will appear in your Postman workspace

### Collection Contents

The collection includes:
- **Health Check** - Verify server is running
- **Get All Books** - Retrieve all books
- **Get Book by ID** - Get a specific book
- **Get Non-existent Book** - Test 404 error
- **Create Book** - Add a new book
- **Create Book - Missing Title** - Test validation
- **Create Book - Missing Author** - Test validation
- **Create Book - Empty Values** - Test validation
- **Update Book** - Update an existing book
- **Update Non-existent Book** - Test 404 error
- **Update Book - Invalid ID** - Test 400 error
- **Update Book - Missing Title** - Test validation
- **Delete Book** - Delete a book
- **Delete Non-existent Book** - Test 404 error
- **Delete Book - Invalid ID** - Test 400 error

### Environment Variable

The collection uses a variable `{{baseUrl}}` set to `http://localhost:3000`. Update this if your server runs on a different port.

### Running Tests

1. Start the server: `npm start`
2. In Postman, select the collection
3. Click **Run** to execute all requests
4. View results in the Collection Runner

---

## Testing Instructions

### Automated Tests

Run the complete test suite:
```bash
npm test
```

This uses Node.js built-in test runner (available in Node.js 18+).

The tests cover:
- ✅ Health endpoint
- ✅ GET /books (all books, empty array)
- ✅ GET /books/:id (valid ID, invalid ID, non-existent)
- ✅ POST /books (success, missing title, missing author, empty values, invalid body)
- ✅ PUT /books/:id (success, non-existent, invalid ID, validation errors)
- ✅ DELETE /books/:id (success, non-existent, invalid ID)
- ✅ Invalid routes (404)
- ✅ Malformed JSON handling

### Manual Testing with curl

**Health Check**
```bash
curl http://localhost:3000/health
```

**Get All Books**
```bash
curl http://localhost:3000/books
```

**Get Book by ID**
```bash
curl http://localhost:3000/books/1
```

**Create Book**
```bash
curl -X POST http://localhost:3000/books \
  -H "Content-Type: application/json" \
  -d '{"title": "New Book", "author": "New Author"}'
```

**Update Book**
```bash
curl -X PUT http://localhost:3000/books/1 \
  -H "Content-Type: application/json" \
  -d '{"title": "Updated Title", "author": "Updated Author"}'
```

**Delete Book**
```bash
curl -X DELETE http://localhost:3000/books/1
```

---

## Important Note: In-Memory Storage

### How It Works

This API uses a JavaScript array (`books[]`) in memory to store data. The data is initialized with three sample books when the server starts.

### Limitations

⚠️ **Data is not persistent** - All data is lost when the server restarts.
⚠️ **Not suitable for production** - This is a learning project only.
⚠️ **No concurrency handling** - Multiple simultaneous requests may cause race conditions.
⚠️ **Memory limited** - Large datasets will consume server memory.

### For Production Use

To make this production-ready, you would need to:
1. Add a database (MongoDB, PostgreSQL, MySQL, etc.)
2. Implement proper data persistence
3. Add authentication and authorization
4. Add rate limiting
5. Add input sanitization
6. Use environment variables for configuration
7. Add logging and monitoring
8. Implement proper error tracking

---

## Interview Preparation

This project covers these common backend interview topics:

1. **What is REST?** - Representational State Transfer, architectural style for APIs
2. **HTTP Methods** - GET (read), POST (create), PUT (update), DELETE (delete)
3. **Express Routing** - `app.get()`, `app.post()`, `app.put()`, `app.delete()`
4. **Middleware** - Functions that process requests before routes (`express.json()`, custom validation)
5. **JSON Parsing** - `express.json()` middleware parses JSON request bodies
6. **HTTP Status Codes** - 200, 201, 400, 404, 500 for different scenarios
7. **Error Handling** - Centralized error middleware with `app.use(errorHandler)`
8. **CORS** - Cross-Origin Resource Sharing (not implemented here, but can be added with `cors` package)
9. **Request/Response Objects** - `req.params`, `req.body`, `req.query`, `res.json()`, `res.status()`
10. **API Testing** - Postman, curl, automated tests with Node.js test runner

---

## License

ISC License - Feel free to use this project for learning purposes.