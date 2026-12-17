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

// Helper function to generate unique IDs
// Finds the maximum existing ID and adds 1
function generateId() {
  if (books.length === 0) return 1;
  const maxId = Math.max(...books.map(book => book.id));
  return maxId + 1;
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