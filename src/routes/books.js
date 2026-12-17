const express = require('express');
const router = express.Router();
const { 
  getAllBooks, 
  getBookById, 
  addBook, 
  updateBook, 
  deleteBook 
} = require('../data/books');

// Middleware to validate book ID parameter
function validateBookId(req, res, next) {
  const id = parseInt(req.params.id);
  
  // Check if ID is a valid number
  if (isNaN(id) || id <= 0) {
    return res.status(400).json({
      error: 'Invalid book ID',
      message: 'Book ID must be a positive integer'
    });
  }
  
  req.bookId = id;
  next();
}

// Middleware to validate book request body
function validateBookBody(req, res, next) {
  const { title, author } = req.body;
  
  // Check if body exists and is a valid object (not null, not array)
  if (!req.body || typeof req.body !== 'object' || Array.isArray(req.body) || req.body === null) {
    return res.status(400).json({
      error: 'Invalid request body',
      message: 'Request body must be a valid JSON object'
    });
  }
  
  // Validate title
  if (!title || typeof title !== 'string' || title.trim() === '') {
    return res.status(400).json({
      error: 'Validation failed',
      message: 'Title is required and must be a non-empty string'
    });
  }
  
  // Validate author
  if (!author || typeof author !== 'string' || author.trim() === '') {
    return res.status(400).json({
      error: 'Validation failed',
      message: 'Author is required and must be a non-empty string'
    });
  }
  
  // Trim whitespace
  req.body.title = title.trim();
  req.body.author = author.trim();
  
  next();
}

// GET /books - Retrieve all books
router.get('/', (req, res) => {
  try {
    const books = getAllBooks();
    res.json({
      success: true,
      count: books.length,
      data: books
    });
  } catch (error) {
    res.status(500).json({
      error: 'Internal server error',
      message: 'Failed to retrieve books'
    });
  }
});

// GET /books/:id - Retrieve a single book by ID
router.get('/:id', validateBookId, (req, res) => {
  try {
    const book = getBookById(req.bookId);
    
    if (!book) {
      return res.status(404).json({
        error: 'Not found',
        message: `Book with ID ${req.bookId} does not exist`
      });
    }
    
    res.json({
      success: true,
      data: book
    });
  } catch (error) {
    res.status(500).json({
      error: 'Internal server error',
      message: 'Failed to retrieve book'
    });
  }
});

// POST /books - Add a new book
router.post('/', validateBookBody, (req, res) => {
  try {
    const { title, author } = req.body;
    const newBook = addBook(title, author);
    
    res.status(201).json({
      success: true,
      message: 'Book created successfully',
      data: newBook
    });
  } catch (error) {
    res.status(500).json({
      error: 'Internal server error',
      message: 'Failed to create book'
    });
  }
});

// PUT /books/:id - Update an existing book
router.put('/:id', validateBookId, validateBookBody, (req, res) => {
  try {
    const { title, author } = req.body;
    const updatedBook = updateBook(req.bookId, title, author);
    
    if (!updatedBook) {
      return res.status(404).json({
        error: 'Not found',
        message: `Book with ID ${req.bookId} does not exist`
      });
    }
    
    res.json({
      success: true,
      message: 'Book updated successfully',
      data: updatedBook
    });
  } catch (error) {
    res.status(500).json({
      error: 'Internal server error',
      message: 'Failed to update book'
    });
  }
});

// DELETE /books/:id - Delete a book
router.delete('/:id', validateBookId, (req, res) => {
  try {
    const deleted = deleteBook(req.bookId);
    
    if (!deleted) {
      return res.status(404).json({
        error: 'Not found',
        message: `Book with ID ${req.bookId} does not exist`
      });
    }
    
    res.json({
      success: true,
      message: 'Book deleted successfully'
    });
  } catch (error) {
    res.status(500).json({
      error: 'Internal server error',
      message: 'Failed to delete book'
    });
  }
});

module.exports = router;