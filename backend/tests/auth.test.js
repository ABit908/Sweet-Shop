// __tests__/auth.test.js

const request = require('supertest');
const mongoose = require('mongoose');
// We will need to set up the express app to be exported from app.js for testing
const app = require('../src/app'); 
const User = require('../src/models/user.model');
const dbConnect = require('../src/config/db'); // Utility to connect to DB

// Configuration for testing (e.g., pointing to a test database)
// We assume DB connection is handled outside this file for isolation
// For the purpose of running tests, we assume a test DB is configured in 'dbConnect'

describe('Authentication Endpoints', () => {

  // --- Setup and Teardown ---
  beforeAll(async () => {
    // Ensure connection to the test database before all tests
    await dbConnect(); 
  });

  beforeEach(async () => {
    // Clear the User collection before each test to ensure test isolation
    await User.deleteMany({});
  });

  afterAll(async () => {
    // Disconnect after all tests are done
    await mongoose.connection.close();
  });
  // -------------------------

  // Note: We skip the /register tests for now, assuming they would be placed here
  // and jump straight to the /login tests.

  describe('POST /api/auth/login', () => {
    const testPassword = 'StrongPassword123';
    let userCredentials = {
      email: 'testlogin@sweetshop.com',
      password: testPassword,
    };

    // Arrange: Create a user in the database *before* running login tests
    beforeEach(async () => {
      // The User Model's pre-save hook handles the password hashing
      await User.create({
        username: 'LoginUser',
        email: userCredentials.email,
        password: userCredentials.password, 
        role: 'user',
      });
    });

    // -----------------------------------------------------
    // Test Case 1: Success - Correct Credentials
    // -----------------------------------------------------
    it('RED: should return 200 and a JWT token for correct credentials', async () => {
      const response = await request(app)
        .post('/api/auth/login')
        .send(userCredentials);

      // --- ASSERTIONS (EXPECTED FAILURES - RED STATE) ---
      expect(response.statusCode).toBe(200); 
      expect(response.body).toHaveProperty('token');
      expect(response.body).toHaveProperty('user');
      expect(response.body.user).toHaveProperty('email', userCredentials.email);
      expect(response.body.user).not.toHaveProperty('password'); // Security check
      // --------------------------------------------------
    });

    // -----------------------------------------------------
    // Test Case 2: Failure - Incorrect Password
    // -----------------------------------------------------
    it('RED: should return 401 Unauthorized for incorrect password', async () => {
      const response = await request(app)
        .post('/api/auth/login')
        .send({
          email: userCredentials.email,
          password: 'WrongPassword123', // Intentional wrong password
        });

      // --- ASSERTIONS (EXPECTED FAILURES - RED STATE) ---
      expect(response.statusCode).toBe(401);
      expect(response.body).toHaveProperty('message', 'Invalid credentials');
      expect(response.body).not.toHaveProperty('token');
      // --------------------------------------------------
    });

    // -----------------------------------------------------
    // Test Case 3: Failure - User Not Found
    // -----------------------------------------------------
    it('RED: should return 401 Unauthorized if the user email does not exist', async () => {
      const response = await request(app)
        .post('/api/auth/login')
        .send({
          email: 'nonexistent@shop.com', // Email not in the database
          password: testPassword,
        });

      // --- ASSERTIONS (EXPECTED FAILURES - RED STATE) ---
      expect(response.statusCode).toBe(401);
      expect(response.body).toHaveProperty('message', 'Invalid credentials');
      expect(response.body).not.toHaveProperty('token');
      // --------------------------------------------------
    });
  });
});


// ... (existing code for setup/teardown) ...

describe('Authentication Middleware (auth.middleware.js)', () => {
    let validToken;
    let testUserId;

    // Arrange: Register and Login a user to get a valid token before tests
    beforeAll(async () => {
        // Register the test user
        const response = await request(app)
            .post('/api/auth/register')
            .send({
                username: 'MiddlewareTester',
                email: 'testauth@shop.com',
                password: 'PasswordSecure123',
            });
        
        // Login the user to get a fresh token (ensuring we use the correct service)
        const loginResponse = await request(app)
            .post('/api/auth/login')
            .send({
                email: 'testauth@shop.com',
                password: 'PasswordSecure123',
            });
        
        validToken = loginResponse.body.token;
        testUserId = loginResponse.body.user.id;
        
        // Ensure we have a valid token to start the tests
        expect(validToken).toBeDefined();
    });

    // -----------------------------------------------------
    // Test Case 1: Failure - Missing Token (No header)
    // -----------------------------------------------------
    it('RED: should return 401 Unauthorized if no token is provided', async () => {
        const response = await request(app)
            .get('/api/protected'); // No Authorization header

        // --- ASSERTIONS (EXPECTED FAILURE - RED STATE) ---
        expect(response.statusCode).toBe(401); 
        expect(response.body).toHaveProperty('message', 'Not authorized, no token');
    });

    // -----------------------------------------------------
    // Test Case 2: Failure - Invalid Token Format (Malformed or expired)
    // -----------------------------------------------------
    it('RED: should return 401 Unauthorized if token is invalid or malformed', async () => {
        const response = await request(app)
            .get('/api/protected')
            .set('Authorization', 'Bearer invalid-jwt-string'); // Invalid JWT

        // --- ASSERTIONS (EXPECTED FAILURE - RED STATE) ---
        expect(response.statusCode).toBe(401);
        expect(response.body).toHaveProperty('message', 'Not authorized, token failed');
    });

    // -----------------------------------------------------
    // Test Case 3: Success - Valid Token
    // -----------------------------------------------------
    it('RED: should return 200 OK and attach user data to request if token is valid', async () => {
        const response = await request(app)
            .get('/api/protected')
            .set('Authorization', `Bearer ${validToken}`); // Correct token

        // --- ASSERTIONS (EXPECTED FAILURE - RED STATE) ---
        expect(response.statusCode).toBe(200);
        expect(response.body).toHaveProperty('message', 'Access granted');
        expect(response.body.user).toBeDefined();
        // Check if the middleware successfully fetched and attached user ID
        expect(response.body.user.id).toBe(testUserId); 
    });
});