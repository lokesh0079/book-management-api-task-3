// In-memory book data store
// This array acts as our "database" - data persists only while the server is running

let books = [
  {
    id: 1,
    title: "Atomic Habits",
    author: "James Clear"
  },
  {
    id: 2,
    title: "The Psychology of Money",
    author: "Morgan Housel"
  },
  {
    id: 3,
    title: "Deep Work",
    author: "Cal Newport"
  }
];

// Monotonic ID counter - never decreases, never reused
// Initialized to highest initial ID + 1
let nextId = 4;

// Helper function to generate unique IDs
// Uses monotonic counter to ensure IDs are never reused
function generateId() {
  return nextId++;
}

// Get all books
function getAllBooks() {
  return books;
}

// Get a single book by ID
function getBookById(id) {
  return books.find(book => book.id === id);
}

// Add a new book
function addBook(title, author) {
  const newBook = {
    id: generateId(),
    title,
    author
  };
  books.push(newBook);
  return newBook;
}

// Update a book by ID
function updateBook(id, title, author) {
  const bookIndex = books.findIndex(book => book.id === id);
  if (bookIndex === -1) return null;
  
  books[bookIndex] = {
    ...books[bookIndex],
    title,
    author
  };
  return books[bookIndex];
}

// Delete a book by ID
function deleteBook(id) {
  const bookIndex = books.findIndex(book => book.id === id);
  if (bookIndex === -1) return false;
  
  books.splice(bookIndex, 1);
  return true;
}

// Reset books to initial state (for testing)
function resetBooks() {
  // Clear the array and repopulate with initial data
  books.length = 0;
  books.push(
    {
      id: 1,
      title: "Atomic Habits",
      author: "James Clear"
    },
    {
      id: 2,
      title: "The Psychology of Money",
      author: "Morgan Housel"
    },
    {
      id: 3,
      title: "Deep Work",
      author: "Cal Newport"
    }
  );
  // Reset monotonic counter to highest initial ID + 1
  nextId = 4;
}

// Export all functions and the books array
module.exports = {
  books,
  getAllBooks,
  getBookById,
  addBook,
  updateBook,
  deleteBook,
  resetBooks
};