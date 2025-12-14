// Add to __tests__/sweet.test.js (New Test File)

const request = require('supertest');
const mongoose = require('mongoose');
const app = require('../src/app');
const Sweet = require('../src/models/sweet.model');
const User = require('../src/models/user.model'); 

// We assume login/registration is working from the previous TDD steps.

describe('Sweet Management Endpoints (/api/sweets)', () => {
    let adminToken;
    let regularToken;
    let regularUserId;

    // --- Setup: Prepare authenticated users ---
    beforeAll(async () => {
        // Clear sweet collection
        await Sweet.deleteMany({});
        await User.deleteMany({});

        // 1. Create a Regular User
        const regularUserResponse = await request(app)
            .post('/api/auth/register')
            .send({ username: 'SweetUser', email: 'user@shop.com', password: 'Password123' });
        
        regularToken = regularUserResponse.body.token;
        regularUserId = regularUserResponse.body.user.id;

        // 2. Create an Admin User (Need to simulate role setting, e.g., via direct DB insert or special register)
        // For testing, we create the admin directly in the DB
        const adminUser = await User.create({
            username: 'ShopAdmin', 
            email: 'admin@shop.com', 
            password: 'AdminPassword123', // Model hook hashes this
            role: 'admin' 
        });
        
        // Log in the admin to get the token (We need a token that contains the 'admin' role)
        const adminLoginResponse = await request(app)
            .post('/api/auth/login')
            .send({ email: 'admin@shop.com', password: 'AdminPassword123' });

        adminToken = adminLoginResponse.body.token;
    });

    afterAll(async () => {
        // Cleanup after all tests
        await Sweet.deleteMany({});
        // We will keep users for potential future tests, but clean up here for simplicity
        await User.deleteMany({}); 
    });

    describe('POST /api/sweets (Create Sweet)', () => {
        const sweetData = {
            name: 'Cherry Lollipops',
            category: 'Hard Candy',
            price: 1.50,
            quantity: 100,
        };

        // -----------------------------------------------------
        // Test Case 1: Failure - No Authentication
        // -----------------------------------------------------
        it('RED: should return 401 Unauthorized if no token is provided', async () => {
            const response = await request(app)
                .post('/api/sweets')
                .send(sweetData);

            // --- ASSERTIONS (EXPECTED FAILURE - RED STATE) ---
            expect(response.statusCode).toBe(401);
            expect(response.body).toHaveProperty('message', 'Not authorized, no token');
        });

        // -----------------------------------------------------
        // Test Case 2: Failure - Missing Data Validation
        // -----------------------------------------------------
        it('RED: should return 400 Bad Request if required fields are missing', async () => {
            const response = await request(app)
                .post('/api/sweets')
                .set('Authorization', `Bearer ${adminToken}`) // Valid token
                .send({ name: 'Fails Validation' }); // Missing category, price, quantity

            // --- ASSERTIONS (EXPECTED FAILURE - RED STATE) ---
            expect(response.statusCode).toBe(400);
            expect(response.body).toHaveProperty('message'); // Mongoose validation error message
        });

        // -----------------------------------------------------
        // Test Case 3: Success - Valid Data and Auth
        // -----------------------------------------------------
        it('RED: should return 201 Created and save the sweet to the database', async () => {
            const response = await request(app)
                .post('/api/sweets')
                .set('Authorization', `Bearer ${adminToken}`)
                .send(sweetData);

            // --- ASSERTIONS (EXPECTED FAILURE - RED STATE) ---
            expect(response.statusCode).toBe(201);
            expect(response.body).toHaveProperty('name', sweetData.name);
            expect(response.body).toHaveProperty('_id');
            
            // Check database to ensure persistence
            const savedSweet = await Sweet.findOne({ name: sweetData.name });
            expect(savedSweet).not.toBeNull();
            expect(savedSweet.price).toBe(sweetData.price);
        });
    });
});

// ... (inside __tests__/sweet.test.js)

describe('GET /api/sweets (List Sweets)', () => {
    
    // We assume adminToken and regularToken are available from the outer scope's beforeAll

    // Setup: Create two known sweets for testing list retrieval
    let sweet1, sweet2;
    beforeAll(async () => {
        // We reuse the setup from the outer scope, but ensure we have at least 2 known sweets.
        const user = await User.findOne({ email: 'user@shop.com' });
        const userId = user._id; 

        sweet1 = await Sweet.create({
            name: 'Gummy Bears',
            category: 'Gummy',
            price: 2.50,
            quantity: 50,
            createdBy: userId,
        });

        sweet2 = await Sweet.create({
            name: 'Chocolate Truffles',
            category: 'Chocolate',
            price: 5.00,
            quantity: 20,
            createdBy: userId,
        });

        // Delete any other sweets to ensure a clean count
        await Sweet.deleteMany({ _id: { $nin: [sweet1._id, sweet2._id] } }); 
    });
    
    // -----------------------------------------------------
    // Test Case 1: Failure - No Authentication
    // -----------------------------------------------------
    it('RED: should return 401 Unauthorized if no token is provided', async () => {
        const response = await request(app)
            .get('/api/sweets'); // No Authorization header

        // --- ASSERTIONS (EXPECTED FAILURE - RED STATE) ---
        expect(response.statusCode).toBe(401);
        expect(response.body).toHaveProperty('message', 'Not authorized, no token');
    });

    // -----------------------------------------------------
    // Test Case 2: Success - Data Retrieval (List all)
    // -----------------------------------------------------
    it('RED: should return 200 OK and an array of all available sweets for an authenticated user', async () => {
        const response = await request(app)
            .get('/api/sweets')
            .set('Authorization', `Bearer ${regularToken}`); // Use any valid token

        // --- ASSERTIONS (EXPECTED FAILURE - RED STATE) ---
        expect(response.statusCode).toBe(200);
        expect(Array.isArray(response.body)).toBe(true);
        expect(response.body.length).toBeGreaterThanOrEqual(2); // We created at least two
        
        // Check structure and content of one item
        const retrievedSweet = response.body.find(s => s.name === sweet1.name);
        expect(retrievedSweet).toBeDefined();
        expect(retrievedSweet.price).toBe(sweet1.price);
        expect(retrievedSweet).not.toHaveProperty('createdBy'); // Unless specifically populated
    });
    
    // -----------------------------------------------------
    // Test Case 3: Success - Empty List
    // -----------------------------------------------------
    it('RED: should return 200 OK and an empty array if no sweets are available', async () => {
        // Arrange: Temporarily clear the sweets collection
        await Sweet.deleteMany({});

        const response = await request(app)
            .get('/api/sweets')
            .set('Authorization', `Bearer ${regularToken}`);

        // --- ASSERTIONS (EXPECTED FAILURE - RED STATE) ---
        expect(response.statusCode).toBe(200);
        expect(response.body).toEqual([]);
        expect(response.body.length).toBe(0);

        // Teardown: Restore the sweets for other tests (important!)
        await Sweet.create(sweet1);
        await Sweet.create(sweet2);
    });
});

// ... (inside __tests__/sweet.test.js)

describe('GET /api/sweets/search (Search Sweets)', () => {
    
    // We assume regularToken is available and sweets are pre-populated.

    // -----------------------------------------------------
    // Test Case 1: Failure - Search by Name (Partial Match)
    // -----------------------------------------------------
    it('RED: should return 200 OK and sweets matching a partial name search (case-insensitive)', async () => {
        const response = await request(app)
            .get('/api/sweets/search?name=bear') // Search for 'Gummy Bears'
            .set('Authorization', `Bearer ${regularToken}`);

        // --- ASSERTIONS (EXPECTED FAILURE - RED STATE) ---
        expect(response.statusCode).toBe(200);
        expect(Array.isArray(response.body)).toBe(true);
        expect(response.body.length).toBe(1);
        expect(response.body[0].name).toContain('Bears');
    });

    // -----------------------------------------------------
    // Test Case 2: Failure - Search by Category
    // -----------------------------------------------------
    it('RED: should return 200 OK and sweets matching the specified category', async () => {
        const response = await request(app)
            .get('/api/sweets/search?category=Chocolate')
            .set('Authorization', `Bearer ${regularToken}`);

        // --- ASSERTIONS (EXPECTED FAILURE - RED STATE) ---
        expect(response.statusCode).toBe(200);
        expect(Array.isArray(response.body)).toBe(true);
        expect(response.body.length).toBe(1);
        expect(response.body[0].category).toBe('Chocolate');
    });

    // -----------------------------------------------------
    // Test Case 3: Failure - Search by Price Range (Min and Max)
    // -----------------------------------------------------
    it('RED: should return 200 OK and sweets within the specified price range ($2.00 to $4.00)', async () => {
        // Only Gummy Bears ($2.50) should match this range.
        const response = await request(app)
            .get('/api/sweets/search?minPrice=2.00&maxPrice=4.00') 
            .set('Authorization', `Bearer ${regularToken}`);

        // --- ASSERTIONS (EXPECTED FAILURE - RED STATE) ---
        expect(response.statusCode).toBe(200);
        expect(Array.isArray(response.body)).toBe(true);
        expect(response.body.length).toBe(1);
        expect(response.body[0].name).toBe('Gummy Bears');
    });
});

// ... (inside __tests__/sweet.test.js)

describe('PUT /api/sweets/:id (Update Sweet)', () => {
    
    let sweetToUpdate;

    // Setup: Ensure we have a specific sweet item created before running the tests
    beforeAll(async () => {
        // Create a dedicated sweet item for the update tests
        const user = await User.findOne({ email: 'user@shop.com' });
        sweetToUpdate = await Sweet.create({
            name: 'Old Sticky Taffy',
            category: 'Taffy',
            price: 0.99,
            quantity: 200,
            createdBy: user._id,
        });
    });

    // -----------------------------------------------------
    // Test Case 1: Failure - No Authentication
    // -----------------------------------------------------
    it('RED: should return 401 Unauthorized if no token is provided', async () => {
        const response = await request(app)
            .put(`/api/sweets/${sweetToUpdate._id}`)
            .send({ price: 1.50 });

        // --- ASSERTIONS (EXPECTED FAILURE - RED STATE) ---
        expect(response.statusCode).toBe(401);
        expect(response.body).toHaveProperty('message', 'Not authorized, no token');
    });

    // -----------------------------------------------------
    // Test Case 2: Failure - Sweet Not Found
    // -----------------------------------------------------
    it('RED: should return 404 Not Found if the sweet ID does not exist', async () => {
        // Use a valid format ID that doesn't exist in the DB
        const nonExistentId = '60c72b1f9f2b3c4d5e6f7a8b'; 
        
        const response = await request(app)
            .put(`/api/sweets/${nonExistentId}`)
            .set('Authorization', `Bearer ${regularToken}`)
            .send({ price: 1.50 });

        // --- ASSERTIONS (EXPECTED FAILURE - RED STATE) ---
        expect(response.statusCode).toBe(404);
        expect(response.body).toHaveProperty('message', 'Sweet item not found');
    });

    // -----------------------------------------------------
    // Test Case 3: Success - Valid Update
    // -----------------------------------------------------
    it('RED: should return 200 OK and the updated sweet item for a valid request', async () => {
        const updateData = {
            name: 'New Premium Taffy',
            price: 1.50, // Updated price
            quantity: 150, // Updated quantity
        };

        const response = await request(app)
            .put(`/api/sweets/${sweetToUpdate._id}`)
            .set('Authorization', `Bearer ${regularToken}`)
            .send(updateData);

        // --- ASSERTIONS (EXPECTED FAILURE - RED STATE) ---
        expect(response.statusCode).toBe(200);
        expect(response.body).toHaveProperty('_id', sweetToUpdate._id.toString());
        expect(response.body).toHaveProperty('name', updateData.name);
        expect(response.body).toHaveProperty('price', updateData.price);
        
        // Check database persistence
        const checkSweet = await Sweet.findById(sweetToUpdate._id);
        expect(checkSweet.name).toBe(updateData.name);
        expect(checkSweet.price).toBe(updateData.price);
    });
});


// ... (inside __tests__/sweet.test.js)

describe('DELETE /api/sweets/:id (Delete Sweet - Admin Only)', () => {
    
    let sweetToDeleteId;
    let nonAdminToken; // regularToken

    // Setup: Create a new sweet for deletion test before each run to ensure it exists
    beforeEach(async () => {
        const user = await User.findOne({ email: 'user@shop.com' });
        const sweetItem = await Sweet.create({
            name: 'Deletion Target',
            category: 'Gummy',
            price: 1.00,
            quantity: 10,
            createdBy: user._id,
        });
        sweetToDeleteId = sweetItem._id.toString();
        nonAdminToken = regularToken; // Reuse the regular user's token
    });
    
    // -----------------------------------------------------
    // Test Case 1: Failure - Non-Admin User Role
    // -----------------------------------------------------
    it('RED: should return 403 Forbidden if a non-admin user attempts deletion', async () => {
        const response = await request(app)
            .delete(`/api/sweets/${sweetToDeleteId}`)
            .set('Authorization', `Bearer ${nonAdminToken}`);

        // --- ASSERTIONS (EXPECTED FAILURE - RED STATE) ---
        expect(response.statusCode).toBe(403);
        expect(response.body).toHaveProperty('message', 'Not authorized as an admin'); 
        
        // Ensure the sweet still exists after the failed attempt
        const checkSweet = await Sweet.findById(sweetToDeleteId);
        expect(checkSweet).not.toBeNull();
    });

    // -----------------------------------------------------
    // Test Case 2: Failure - Sweet Not Found (Admin Role)
    // -----------------------------------------------------
    it('RED: should return 404 Not Found if Admin attempts to delete a non-existent ID', async () => {
        const nonExistentId = '60c72b1f9f2b3c4d5e6f7a8b'; 
        
        const response = await request(app)
            .delete(`/api/sweets/${nonExistentId}`)
            .set('Authorization', `Bearer ${adminToken}`); // Valid Admin Token

        // --- ASSERTIONS (EXPECTED FAILURE - RED STATE) ---
        expect(response.statusCode).toBe(404);
        expect(response.body).toHaveProperty('message', 'Sweet item not found');
    });

    // -----------------------------------------------------
    // Test Case 3: Success - Valid Deletion by Admin
    // -----------------------------------------------------
    it('RED: should return 204 No Content and remove the sweet from the database for an Admin', async () => {
        const response = await request(app)
            .delete(`/api/sweets/${sweetToDeleteId}`)
            .set('Authorization', `Bearer ${adminToken}`);

        // --- ASSERTIONS (EXPECTED FAILURE - RED STATE) ---
        expect(response.statusCode).toBe(204); // Standard status for successful deletion with no body
        expect(response.body).toEqual({}); // Body should be empty

        // Check database to ensure deletion persistence
        const checkSweet = await Sweet.findById(sweetToDeleteId);
        expect(checkSweet).toBeNull();
    });
});

// ... (inside __tests__/sweet.test.js)

describe('POST /api/sweets/:id/purchase (Purchase Sweet)', () => {
    
    let inStockSweetId;
    let outOfStockSweetId;
    let regularUserToken; // Reuse existing token

    // Setup: Create two sweets: one in stock, one out of stock
    beforeAll(async () => {
        const user = await User.findOne({ email: 'user@shop.com' });
        regularUserToken = regularToken; // Assuming regularToken is in scope

        // Sweet 1: In Stock (for success test)
        const inStockSweet = await Sweet.create({
            name: 'In Stock Mint',
            category: 'Mint',
            price: 1.00,
            quantity: 5,
            createdBy: user._id,
        });
        inStockSweetId = inStockSweet._id.toString();

        // Sweet 2: Out of Stock (for failure test)
        const outOfStockSweet = await Sweet.create({
            name: 'Out of Stock Gummy',
            category: 'Gummy',
            price: 2.00,
            quantity: 0,
            createdBy: user._id,
        });
        outOfStockSweetId = outOfStockSweet._id.toString();
    });

    // -----------------------------------------------------
    // Test Case 1: Failure - Out of Stock (Quantity Zero)
    // -----------------------------------------------------
    it('RED: should return 400 Bad Request if the sweet is out of stock (quantity is 0)', async () => {
        const response = await request(app)
            .post(`/api/sweets/${outOfStockSweetId}/purchase`)
            .set('Authorization', `Bearer ${regularUserToken}`);

        // --- ASSERTIONS (EXPECTED FAILURE - RED STATE) ---
        expect(response.statusCode).toBe(400);
        expect(response.body).toHaveProperty('message', 'Sweet is currently out of stock.');
        
        // Ensure quantity remains 0
        const checkSweet = await Sweet.findById(outOfStockSweetId);
        expect(checkSweet.quantity).toBe(0);
    });

    // -----------------------------------------------------
    // Test Case 2: Failure - Sweet Not Found
    // -----------------------------------------------------
    it('RED: should return 404 Not Found if the sweet ID does not exist', async () => {
        const nonExistentId = '60c72b1f9f2b3c4d5e6f7a8b'; 
        
        const response = await request(app)
            .post(`/api/sweets/${nonExistentId}/purchase`)
            .set('Authorization', `Bearer ${regularUserToken}`);

        // --- ASSERTIONS (EXPECTED FAILURE - RED STATE) ---
        expect(response.statusCode).toBe(404);
        expect(response.body).toHaveProperty('message', 'Sweet item not found');
    });

    // -----------------------------------------------------
    // Test Case 3: Success - Valid Purchase
    // -----------------------------------------------------
    it('RED: should return 200 OK and decrease the quantity by 1 for a successful purchase', async () => {
        const initialSweet = await Sweet.findById(inStockSweetId);
        const initialQuantity = initialSweet.quantity; // Should be 5

        const response = await request(app)
            .post(`/api/sweets/${inStockSweetId}/purchase`)
            .set('Authorization', `Bearer ${regularUserToken}`);

        // --- ASSERTIONS (EXPECTED FAILURE - RED STATE) ---
        expect(response.statusCode).toBe(200);
        expect(response.body).toHaveProperty('quantity', initialQuantity - 1); // Expect 4

        // Check database persistence
        const finalSweet = await Sweet.findById(inStockSweetId);
        expect(finalSweet.quantity).toBe(initialQuantity - 1);
    });
});
// ... (inside __tests__/sweet.test.js)

describe('POST /api/sweets/:id/restock (Restock Sweet - Admin Only)', () => {
    
    let sweetToRestockId;
    let initialQuantity;

    // Setup: Create a sweet item with a known quantity before each test
    beforeEach(async () => {
        const user = await User.findOne({ email: 'user@shop.com' });
        const sweetItem = await Sweet.create({
            name: 'Restock Target',
            category: 'Gummy',
            price: 1.00,
            quantity: 10,
            createdBy: user._id,
        });
        sweetToRestockId = sweetItem._id.toString();
        initialQuantity = sweetItem.quantity; // 10
    });

    // -----------------------------------------------------
    // Test Case 1: Failure - Non-Admin User Role
    // -----------------------------------------------------
    it('RED: should return 403 Forbidden if a non-admin user attempts restock', async () => {
        const restockAmount = 5;
        const response = await request(app)
            .post(`/api/sweets/${sweetToRestockId}/restock`)
            .set('Authorization', `Bearer ${regularToken}`) // Non-Admin Token
            .send({ restockAmount });

        // --- ASSERTIONS (EXPECTED FAILURE - RED STATE) ---
        expect(response.statusCode).toBe(403);
        expect(response.body).toHaveProperty('message', 'Not authorized as an admin'); 
        
        // Ensure quantity remains unchanged
        const checkSweet = await Sweet.findById(sweetToRestockId);
        expect(checkSweet.quantity).toBe(initialQuantity);
    });

    // -----------------------------------------------------
    // Test Case 2: Failure - Missing Restock Amount
    // -----------------------------------------------------
    it('RED: should return 400 Bad Request if restockAmount is missing (Admin)', async () => {
        const response = await request(app)
            .post(`/api/sweets/${sweetToRestockId}/restock`)
            .set('Authorization', `Bearer ${adminToken}`) // Admin Token
            .send({}); // Missing restockAmount

        // --- ASSERTIONS (EXPECTED FAILURE - RED STATE) ---
        expect(response.statusCode).toBe(400);
        expect(response.body).toHaveProperty('message', 'Restock amount is required and must be positive.');
    });

    // -----------------------------------------------------
    // Test Case 3: Success - Valid Restock by Admin
    // -----------------------------------------------------
    it('RED: should return 200 OK and increase the quantity by the restock amount (Admin)', async () => {
        const restockAmount = 25;
        const expectedQuantity = initialQuantity + restockAmount; // 10 + 25 = 35

        const response = await request(app)
            .post(`/api/sweets/${sweetToRestockId}/restock`)
            .set('Authorization', `Bearer ${adminToken}`)
            .send({ restockAmount });

        // --- ASSERTIONS (EXPECTED FAILURE - RED STATE) ---
        expect(response.statusCode).toBe(200);
        expect(response.body).toHaveProperty('quantity', expectedQuantity);

        // Check database persistence
        const finalSweet = await Sweet.findById(sweetToRestockId);
        expect(finalSweet.quantity).toBe(expectedQuantity);
    });
});

// ... (inside __tests__/sweet.test.js)

describe('GET /api/sweets/:id (Get Sweet by ID)', () => {
    
    let existingSweetId;
    let regularUserToken; 

    // Setup: Ensure we have a sweet item created
    beforeAll(async () => {
        const user = await User.findOne({ email: 'user@shop.com' });
        const sweetItem = await Sweet.create({
            name: 'Detail View Candy',
            category: 'Caramel',
            price: 3.50,
            quantity: 50,
            createdBy: user._id,
        });
        existingSweetId = sweetItem._id.toString();
        regularUserToken = regularToken; // Reuse existing token
    });

    // -----------------------------------------------------
    // Test Case 1: Failure - No Authentication
    // -----------------------------------------------------
    it('RED: should return 401 Unauthorized if no token is provided', async () => {
        const response = await request(app)
            .get(`/api/sweets/${existingSweetId}`);

        // --- ASSERTIONS (EXPECTED FAILURE - RED STATE) ---
        expect(response.statusCode).toBe(401);
        expect(response.body).toHaveProperty('message', 'Not authorized, no token');
    });

    // -----------------------------------------------------
    // Test Case 2: Failure - Sweet Not Found
    // -----------------------------------------------------
    it('RED: should return 404 Not Found if the sweet ID does not exist', async () => {
        const nonExistentId = '60c72b1f9f2b3c4d5e6f7a8b'; 
        
        const response = await request(app)
            .get(`/api/sweets/${nonExistentId}`)
            .set('Authorization', `Bearer ${regularUserToken}`);

        // --- ASSERTIONS (EXPECTED FAILURE - RED STATE) ---
        expect(response.statusCode).toBe(404);
        expect(response.body).toHaveProperty('message', 'Sweet item not found');
    });

    // -----------------------------------------------------
    // Test Case 3: Success - Valid ID
    // -----------------------------------------------------
    it('RED: should return 200 OK and the correct sweet object for a valid ID', async () => {
        const response = await request(app)
            .get(`/api/sweets/${existingSweetId}`)
            .set('Authorization', `Bearer ${regularUserToken}`);

        // --- ASSERTIONS (EXPECTED FAILURE - RED STATE) ---
        expect(response.statusCode).toBe(200);
        expect(response.body).toHaveProperty('_id', existingSweetId);
        expect(response.body).toHaveProperty('name', 'Detail View Candy');
    });
});
