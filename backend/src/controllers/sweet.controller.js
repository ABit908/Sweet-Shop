// src/controllers/sweet.controller.js

const SweetService = require('../services/sweet.service');
const asyncHandler = require('express-async-handler'); // Reusing the utility
const CustomError = require('../utils/CustomError');


class SweetController {

    /**
     * POST /api/sweets - Create a new sweet item (Protected)
     */
     getAllSweets = asyncHandler(async (req, res) => {
        const { category, minPrice, maxPrice } = req.query;
        const filter = {}; // Mongoose query object

        // 1. Filter by Category
        if (category) {
            filter.category = category; // Exact match
        }

        // 2. Filter by Price Range
        if (minPrice || maxPrice) {
            filter.price = {};
            if (minPrice) {
                // $gte: Greater than or equal to
                filter.price.$gte = parseFloat(minPrice);
            }
            if (maxPrice) {
                // $lte: Less than or equal to
                filter.price.$lte = parseFloat(maxPrice);
            }
        }
        
        // Example: Sorting by price (optional, but good practice)
        const sweets = await Sweet.find(filter).sort({ name: 1 });

        res.status(200).json(sweets);
    });

    createSweet = asyncHandler(async (req, res) => {
        // req.user is attached by the 'protect' middleware (Test Case 1 protection is handled there)
        const userId = req.user._id; 
        const sweetData = req.body;

        const newSweet = await SweetService.createSweet(sweetData, userId);

        res.status(201).json(newSweet); // Test Case 3 Success
    });

    // Placeholder for other controller methods
    listSweets = asyncHandler(async (req, res) => {
        // Test Case 1 protection is handled by the 'protect' middleware in the route.
        
        const sweets = await SweetService.listAllSweets();

        // Test Case 2 & 3 Success: Return the list (Mongoose handles empty array correctly)
        res.status(200).json(sweets); 
    });
    searchSweets = asyncHandler(async (req, res) => {
        // Pass the entire query object to the service layer for filtering
        const sweets = await SweetService.searchSweets(req.query);

        res.status(200).json(sweets);
    });
    addSweet = asyncHandler(async (req, res) => {
        // Includes name, category, price, quantity, imageBase64, and imageContentType
        const { name, category, price, quantity, imageBase64, imageContentType } = req.body; 

        // ... (existing checks) ...

        // 3. Create and save the new sweet
        const newSweet = await Sweet.create({
            name,
            category,
            price: parseFloat(price),
            quantity: parseInt(quantity, 10),
            imageBase64: imageBase64,           // <--- Store Base64 string
            imageContentType: imageContentType  // <--- Store content type
        });

        res.status(201).json(newSweet);
    });
    updateSweet = asyncHandler(async (req, res) => {
        const { id } = req.params;
        const updateData = req.body;

        const updatedSweet = await SweetService.updateSweet(id, updateData);

        // Test Case 3 Success: Return the updated sweet
        res.status(200).json(updatedSweet); 
    });
    deleteSweet = asyncHandler(async (req, res) => {
        const { id } = req.params;

        await SweetService.deleteSweet(id);

        // Test Case 3 Success: Return 204 No Content
        res.status(204).send(); 
    });
    purchaseSweet = asyncHandler(async (req, res) => {
        const { id } = req.params;

        // No body data needed, just the ID
        const updatedSweet = await SweetService.purchaseSweet(id);

        // Test Case 3 Success
        res.status(200).json(updatedSweet); 
    });
    restockSweet = asyncHandler(async (req, res) => {
        const { id } = req.params;
        const { restockAmount } = req.body; // Expecting restockAmount in the body

        // Test Case 2 logic: Validate restockAmount
        const amount = parseInt(restockAmount, 10);
        if (isNaN(amount) || amount <= 0) {
            return res.status(400).json({ 
                message: 'Restock amount is required and must be positive.' 
            });
        }
        
        const updatedSweet = await SweetService.restockSweet(id, amount);

        // Test Case 3 Success
        res.status(200).json(updatedSweet); 
    });
    getSweetById = asyncHandler(async (req, res) => {
        const { id } = req.params;
        
        const sweet = await SweetService.getSweetById(id);

        // Test Case 3 Success
        res.status(200).json(sweet); 
    });
}

module.exports = new SweetController();