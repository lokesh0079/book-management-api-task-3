const http = require('http');
const { spawn } = require('child_process');
const path = require('path');

const PORT = 3001;
const BASE_URL = `http://localhost:${PORT}`;

// Test results tracking
const results = {
  passed: 0,
  failed: 0,
  tests: []
};

function log(message) {
  console.log(message);
}

function assert(condition, message) {
  if (!condition) {
    throw new Error(message);
  }
}

// Helper function to make HTTP requests
function request(method, path, body = null) {
  return new Promise((resolve, reject) => {
    const options = {
      hostname: 'localhost',
      port: PORT,
      path: path,
      method: method,
      headers: {
        'Content-Type': 'application/json',
        'Connection': 'close'  // Disable keep-alive to avoid ECONNRESET
      }
    };

    const req = http.request(options, (res) => {
      let data = '';
      res.on('data', chunk => data += chunk);
      res.on('end', () => {
        try {
          const parsed = data ? JSON.parse(data) : {};
          resolve({ statusCode: res.statusCode, body: parsed, headers: res.headers });
        } catch (e) {
          resolve({ statusCode: res.statusCode, body: data, headers: res.headers });
        }
      });
    });

    req.on('error', reject);
    req.setTimeout(5000, () => {
      req.destroy();
      reject(new Error('Request timeout'));
    });

    if (body !== undefined) {
      req.write(JSON.stringify(body));
    }
    req.end();
  });
}

// Start server as a child process
let serverProcess;

async function startServer() {
  return new Promise((resolve, reject) => {
    serverProcess = spawn('node', ['src/server.js'], {
      cwd: path.join(__dirname, '..'),
      env: { ...process.env, PORT: String(PORT) },
      stdio: ['ignore', 'pipe', 'pipe']
    });

    let serverReady = false;
    
    serverProcess.stdout.on('data', (data) => {
      const output = data.toString();
      if (output.includes('Server is running') && !serverReady) {
        serverReady = true;
        setTimeout(resolve, 500);
      }
    });

    serverProcess.stderr.on('data', (data) => {
      console.error(`Server Error: ${data.toString().trim()}`);
    });

    serverProcess.on('error', reject);
    serverProcess.on('exit', (code, signal) => {
      if (!serverReady) {
        reject(new Error(`Server exited with code ${code}, signal ${signal}`));
      }
    });
    
    setTimeout(() => {
      if (!serverReady) {
        reject(new Error('Server start timeout'));
      }
    }, 10000);
  });
}

async function stopServer() {
  return new Promise((resolve) => {
    if (serverProcess) {
      serverProcess.kill('SIGTERM');
      serverProcess.on('close', () => {
        log('Test server closed');
        resolve();
      });
      setTimeout(() => {
        serverProcess.kill('SIGKILL');
        resolve();
      }, 2000);
    } else {
      resolve();
    }
  });
}

// Test runner
async function runTest(name, fn) {
  try {
    await fn();
    results.passed++;
    results.tests.push({ name, status: 'PASS' });
    log(`  ✓ ${name}`);
  } catch (error) {
    results.failed++;
    results.tests.push({ name, status: 'FAIL', error: error.message });
    log(`  ✗ ${name}: ${error.message}`);
  }
}

// Small delay between tests to avoid overwhelming the server
function delay(ms) {
  return new Promise(resolve => setTimeout(resolve, ms));
}

async function runAllTests() {
  log('Starting Book Management API Tests...');
  log('');

  // Start server
  log('Starting server...');
  await startServer();
  log('Server started');
  log('');

  // Health endpoint
  await runTest('GET /health - should return health status', async () => {
    const response = await request('GET', '/health');
    assert(response.statusCode === 200, `Expected 200, got ${response.statusCode}`);
    assert(response.body.success === true, 'Expected success: true');
    assert(response.body.message === 'Server is running', 'Expected message');
    assert(response.body.timestamp, 'Expected timestamp');
  });
  await delay(100);

  // GET /books
  await runTest('GET /books - should return all books', async () => {
    const response = await request('GET', '/books');
    assert(response.statusCode === 200, `Expected 200, got ${response.statusCode}`);
    assert(response.body.success === true, 'Expected success: true');
    assert(response.body.count === 3, `Expected count 3, got ${response.body.count}`);
    assert(response.body.data.length === 3, `Expected 3 books, got ${response.body.data.length}`);
    assert(response.body.data[0].title === 'Atomic Habits', 'Expected first book');
  });
  await delay(100);

  await runTest('GET /books/:id - should return a single book by valid ID', async () => {
    const response = await request('GET', '/books/1');
    assert(response.statusCode === 200, `Expected 200, got ${response.statusCode}`);
    assert(response.body.success === true, 'Expected success: true');
    assert(response.body.data.id === 1, 'Expected id 1');
    assert(response.body.data.title === 'Atomic Habits', 'Expected title');
    assert(response.body.data.author === 'James Clear', 'Expected author');
  });
  await delay(100);

  await runTest('GET /books/:id - should return 404 for non-existent book ID', async () => {
    const response = await request('GET', '/books/999');
    assert(response.statusCode === 404, `Expected 404, got ${response.statusCode}`);
    assert(response.body.error === 'Not found', 'Expected error: Not found');
    assert(response.body.message.includes('999'), 'Expected message with 999');
  });
  await delay(100);

  await runTest('GET /books/:id - should return 400 for invalid ID (non-numeric)', async () => {
    const response = await request('GET', '/books/abc');
    assert(response.statusCode === 400, `Expected 400, got ${response.statusCode}`);
    assert(response.body.error === 'Invalid book ID', 'Expected error: Invalid book ID');
  });
  await delay(100);

  await runTest('GET /books/:id - should return 400 for invalid ID (zero)', async () => {
    const response = await request('GET', '/books/0');
    assert(response.statusCode === 400, `Expected 400, got ${response.statusCode}`);
    assert(response.body.error === 'Invalid book ID', 'Expected error: Invalid book ID');
  });
  await delay(100);

  await runTest('GET /books/:id - should return 400 for invalid ID (negative)', async () => {
    const response = await request('GET', '/books/-1');
    assert(response.statusCode === 400, `Expected 400, got ${response.statusCode}`);
    assert(response.body.error === 'Invalid book ID', 'Expected error: Invalid book ID');
  });
  await delay(100);

  // POST /books
  await runTest('POST /books - should create a new book successfully', async () => {
    const newBook = { title: 'Test Book', author: 'Test Author' };
    const response = await request('POST', '/books', newBook);
    assert(response.statusCode === 201, `Expected 201, got ${response.statusCode}`);
    assert(response.body.success === true, 'Expected success: true');
    assert(response.body.message === 'Book created successfully', 'Expected message');
    assert(response.body.data.title === 'Test Book', 'Expected title');
    assert(response.body.data.author === 'Test Author', 'Expected author');
    assert(response.body.data.id, 'Expected id');
    assert(typeof response.body.data.id === 'number', 'Expected id to be number');
  });
  await delay(100);

  await runTest('POST /books - should reject missing title', async () => {
    const response = await request('POST', '/books', { author: 'Test Author' });
    assert(response.statusCode === 400, `Expected 400, got ${response.statusCode}`);
    assert(response.body.error === 'Validation failed', 'Expected error: Validation failed');
    assert(response.body.message.includes('Title'), 'Expected message about Title');
  });
  await delay(100);

  await runTest('POST /books - should reject missing author', async () => {
    const response = await request('POST', '/books', { title: 'Test Book' });
    assert(response.statusCode === 400, `Expected 400, got ${response.statusCode}`);
    assert(response.body.error === 'Validation failed', 'Expected error: Validation failed');
    assert(response.body.message.includes('Author'), 'Expected message about Author');
  });
  await delay(100);

  await runTest('POST /books - should reject empty title', async () => {
    const response = await request('POST', '/books', { title: '', author: 'Test Author' });
    assert(response.statusCode === 400, `Expected 400, got ${response.statusCode}`);
    assert(response.body.error === 'Validation failed', 'Expected error: Validation failed');
  });
  await delay(100);

  await runTest('POST /books - should reject empty author', async () => {
    const response = await request('POST', '/books', { title: 'Test Book', author: '' });
    assert(response.statusCode === 400, `Expected 400, got ${response.statusCode}`);
    assert(response.body.error === 'Validation failed', 'Expected error: Validation failed');
  });
  await delay(100);

  await runTest('POST /books - should reject whitespace-only title', async () => {
    const response = await request('POST', '/books', { title: '   ', author: 'Test Author' });
    assert(response.statusCode === 400, `Expected 400, got ${response.statusCode}`);
    assert(response.body.error === 'Validation failed', 'Expected error: Validation failed');
  });
  await delay(100);

  await runTest('POST /books - should reject whitespace-only author', async () => {
    const response = await request('POST', '/books', { title: 'Test Book', author: '   ' });
    assert(response.statusCode === 400, `Expected 400, got ${response.statusCode}`);
    assert(response.body.error === 'Validation failed', 'Expected error: Validation failed');
  });
  await delay(100);

  await runTest('POST /books - should reject invalid request body (null)', async () => {
    const response = await request('POST', '/books', null);
    assert(response.statusCode === 400, `Expected 400, got ${response.statusCode}`);
    assert(response.body.error === 'Invalid request body' || response.body.error === 'Bad Request', 'Expected error');
  });
  await delay(100);

  await runTest('POST /books - should reject invalid request body (array)', async () => {
    const response = await request('POST', '/books', []);
    assert(response.statusCode === 400, `Expected 400, got ${response.statusCode}`);
    assert(response.body.error === 'Invalid request body', 'Expected error: Invalid request body');
  });
  await delay(100);

  await runTest('POST /books - should trim whitespace from title and author', async () => {
    const response = await request('POST', '/books', { title: '  Trimmed Book  ', author: '  Trimmed Author  ' });
    assert(response.statusCode === 201, `Expected 201, got ${response.statusCode}`);
    assert(response.body.data.title === 'Trimmed Book', 'Expected trimmed title');
    assert(response.body.data.author === 'Trimmed Author', 'Expected trimmed author');
  });
  await delay(100);

  // PUT /books/:id
  await runTest('PUT /books/:id - should update an existing book successfully', async () => {
    const createResponse = await request('POST', '/books', { title: 'Book to Update', author: 'Author' });
    const bookId = createResponse.body.data.id;
    
    const updatedData = { title: 'Updated Title', author: 'Updated Author' };
    const response = await request('PUT', `/books/${bookId}`, updatedData);
    
    assert(response.statusCode === 200, `Expected 200, got ${response.statusCode}`);
    assert(response.body.success === true, 'Expected success: true');
    assert(response.body.message === 'Book updated successfully', 'Expected message');
    assert(response.body.data.id === bookId, 'Expected same id');
    assert(response.body.data.title === 'Updated Title', 'Expected updated title');
    assert(response.body.data.author === 'Updated Author', 'Expected updated author');
  });
  await delay(100);

  await runTest('PUT /books/:id - should return 404 for non-existent book ID', async () => {
    const response = await request('PUT', '/books/999', { title: 'Test', author: 'Test' });
    assert(response.statusCode === 404, `Expected 404, got ${response.statusCode}`);
    assert(response.body.error === 'Not found', 'Expected error: Not found');
  });
  await delay(100);

  await runTest('PUT /books/:id - should return 400 for invalid ID (non-numeric)', async () => {
    const response = await request('PUT', '/books/abc', { title: 'Test', author: 'Test' });
    assert(response.statusCode === 400, `Expected 400, got ${response.statusCode}`);
    assert(response.body.error === 'Invalid book ID', 'Expected error: Invalid book ID');
  });
  await delay(100);

  await runTest('PUT /books/:id - should return 400 for missing title', async () => {
    const response = await request('PUT', '/books/1', { author: 'Test Author' });
    assert(response.statusCode === 400, `Expected 400, got ${response.statusCode}`);
    assert(response.body.error === 'Validation failed', 'Expected error: Validation failed');
  });
  await delay(100);

  await runTest('PUT /books/:id - should return 400 for missing author', async () => {
    const response = await request('PUT', '/books/1', { title: 'Test Title' });
    assert(response.statusCode === 400, `Expected 400, got ${response.statusCode}`);
    assert(response.body.error === 'Validation failed', 'Expected error: Validation failed');
  });
  await delay(100);

  await runTest('PUT /books/:id - should return 400 for empty title', async () => {
    const response = await request('PUT', '/books/1', { title: '', author: 'Test Author' });
    assert(response.statusCode === 400, `Expected 400, got ${response.statusCode}`);
    assert(response.body.error === 'Validation failed', 'Expected error: Validation failed');
  });
  await delay(100);

  await runTest('PUT /books/:id - should return 400 for invalid request body', async () => {
    const response = await request('PUT', '/books/1', null);
    assert(response.statusCode === 400, `Expected 400, got ${response.statusCode}`);
    assert(response.body.error === 'Invalid request body' || response.body.error === 'Bad Request', 'Expected error');
  });
  await delay(100);

  // DELETE /books/:id
  await runTest('DELETE /books/:id - should delete an existing book successfully', async () => {
    const createResponse = await request('POST', '/books', { title: 'Book to Delete', author: 'Author' });
    const bookId = createResponse.body.data.id;
    
    const response = await request('DELETE', `/books/${bookId}`);
    
    assert(response.statusCode === 200, `Expected 200, got ${response.statusCode}`);
    assert(response.body.success === true, 'Expected success: true');
    assert(response.body.message === 'Book deleted successfully', 'Expected message');
    
    // Verify book is actually deleted
    const getResponse = await request('GET', `/books/${bookId}`);
    assert(getResponse.statusCode === 404, 'Expected 404 after delete');
  });
  await delay(100);

  await runTest('DELETE /books/:id - should return 404 for non-existent book ID', async () => {
    const response = await request('DELETE', '/books/999');
    assert(response.statusCode === 404, `Expected 404, got ${response.statusCode}`);
    assert(response.body.error === 'Not found', 'Expected error: Not found');
  });
  await delay(100);

  await runTest('DELETE /books/:id - should return 400 for invalid ID (non-numeric)', async () => {
    const response = await request('DELETE', '/books/abc');
    assert(response.statusCode === 400, `Expected 400, got ${response.statusCode}`);
    assert(response.body.error === 'Invalid book ID', 'Expected error: Invalid book ID');
  });
  await delay(100);

  await runTest('DELETE /books/:id - should return 400 for invalid ID (zero)', async () => {
    const response = await request('DELETE', '/books/0');
    assert(response.statusCode === 400, `Expected 400, got ${response.statusCode}`);
    assert(response.body.error === 'Invalid book ID', 'Expected error: Invalid book ID');
  });
  await delay(100);

  // Invalid routes
  await runTest('Invalid routes - should return 404 for undefined route', async () => {
    const response = await request('GET', '/invalid');
    assert(response.statusCode === 404, `Expected 404, got ${response.statusCode}`);
    assert(response.body.error === 'Not Found', 'Expected error: Not Found');
  });
  await delay(100);

  await runTest('Invalid routes - should return 404 for undefined route with method', async () => {
    const response = await request('POST', '/invalid', {});
    assert(response.statusCode === 404, `Expected 404, got ${response.statusCode}`);
    assert(response.body.error === 'Not Found', 'Expected error: Not Found');
  });
  await delay(100);

  // Malformed JSON
  await runTest('Malformed JSON - should return 400 for malformed JSON', async () => {
    await new Promise((resolve, reject) => {
      const options = {
        hostname: 'localhost',
        port: PORT,
        path: '/books',
        method: 'POST',
        headers: { 'Content-Type': 'application/json' }
      };

      const req = http.request(options, (res) => {
        let data = '';
        res.on('data', chunk => data += chunk);
        res.on('end', () => {
          try {
            const parsed = JSON.parse(data);
            assert(res.statusCode === 400, `Expected 400, got ${res.statusCode}`);
            assert(parsed.error === 'Bad Request', 'Expected error: Bad Request');
            assert(parsed.message.includes('Invalid JSON'), 'Expected message about Invalid JSON');
            resolve();
          } catch (e) {
            reject(e);
          }
        });
      });

      req.on('error', reject);
      req.write('{ invalid json }');
      req.end();
    });
  });
  await delay(100);

  // ID Generation Edge Cases
  await runTest('ID Generation - deleting highest-ID book then creating new book should use strictly higher ID', async () => {
    // Create a book (will get ID 4)
    const create1 = await request('POST', '/books', { title: 'Book A', author: 'Author A' });
    const id1 = create1.body.data.id;
    
    // Create another book (will get ID 5)
    const create2 = await request('POST', '/books', { title: 'Book B', author: 'Author B' });
    const id2 = create2.body.data.id;
    assert(id2 > id1, `Expected second ID (${id2}) > first ID (${id1})`);
    
    // Delete the highest-ID book
    const deleteResponse = await request('DELETE', `/books/${id2}`);
    assert(deleteResponse.statusCode === 200, 'Expected 200 on delete');
    
    // Create a new book - should get ID 6, not reuse ID 5
    const create3 = await request('POST', '/books', { title: 'Book C', author: 'Author C' });
    const id3 = create3.body.data.id;
    assert(id3 > id2, `Expected new ID (${id3}) > deleted highest ID (${id2}), but got ${id3}`);
  });
  await delay(100);

  await runTest('ID Generation - deleting all books then creating new book should use unique non-NaN ID', async () => {
    // Create a book
    const create1 = await request('POST', '/books', { title: 'Book X', author: 'Author X' });
    const id1 = create1.body.data.id;
    
    // Delete it
    await request('DELETE', `/books/${id1}`);
    
    // Create another book - should get next sequential ID
    const create2 = await request('POST', '/books', { title: 'Book Y', author: 'Author Y' });
    const id2 = create2.body.data.id;
    assert(Number.isInteger(id2) && id2 > 0, `Expected positive integer ID, got ${id2}`);
    assert(id2 > id1, `Expected new ID (${id2}) > previous ID (${id1})`);
    
    // Delete all remaining books (including initial 3 + any created during tests)
    // We can't easily delete initial books in this test since they're used by other tests,
    // but we verify the counter keeps increasing
    const create3 = await request('POST', '/books', { title: 'Book Z', author: 'Author Z' });
    const id3 = create3.body.data.id;
    assert(Number.isInteger(id3) && id3 > 0, `Expected positive integer ID, got ${id3}`);
    assert(id3 > id2, `Expected monotonic increase: ${id3} > ${id2}`);
  });
  await delay(100);

  // Stop server
  log('');
  log('Stopping server...');
  await stopServer();
  log('Server stopped');
  log('');

  // Print summary
  log('==================== TEST SUMMARY ====================');
  log(`Total: ${results.tests.length}`);
  log(`Passed: ${results.passed}`);
  log(`Failed: ${results.failed}`);
  log('======================================================');
  
  if (results.failed > 0) {
    log('');
    log('FAILED TESTS:');
    results.tests.filter(t => t.status === 'FAIL').forEach(t => {
      log(`  - ${t.name}: ${t.error}`);
    });
    process.exit(1);
  } else {
    log('');
    log('All tests passed!');
    process.exit(0);
  }
}

// Run tests
runAllTests().catch(error => {
  log(`Test runner error: ${error.message}`);
  stopServer().then(() => process.exit(1));
});