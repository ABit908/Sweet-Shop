// src/services/sweet.service.js

const Sweet = require('../models/sweet.model');

class SweetService {

    /**
     * Creates a new sweet item in the inventory.
     * @param {object} sweetData - The data for the new sweet.
     * @param {string} userId - The ID of the user creating the sweet (from req.user).
     * @returns {Promise<object>} The created sweet document.
     * @returns {Promise<array>} Array of sweet documents.
     */
     async listAllSweets() {
        // Test Case 2 & 3 logic: Simply retrieve all documents.
        // We can add sorting/pagination later during refactoring if needed.
        const sweets = await Sweet.find({}).sort({ name: 1 });
        return sweets;
    }
    async createSweet(sweetData, userId) {
        
        // Add the creator's ID to the data
        const sweetToCreate = {
            ...sweetData,
            createdBy: userId,
        };

        // Create the sweet. Mongoose handles validation errors here (Test Case 2)
        const newSweet = await Sweet.create(sweetToCreate);

        return newSweet;
    }

    // Placeholder for other sweet methods (list, search, update, delete)
    
    async listAllSweets() {
        // Test Case 2 & 3 logic: Simply retrieve all documents.
        // We can add sorting/pagination later during refactoring if needed.
        const sweets = await Sweet.find({}).sort({ name: 1 });
        return sweets;
    }
    
    
    /**
     * Searches for sweet items based on name, category, and price range.
     * @param {object} query - Query parameters (name, category, minPrice, maxPrice).
     * @returns {Promise<array>} Array of matching sweet documents.
     */
     async searchSweets(query) {
        const filter = {};
        
        // 1. Search by Name (Test Case 1)
        if (query.name) {
            // Use Mongoose regex for partial match and case insensitivity ('i')
            filter.name = { $regex: query.name, $options: 'i' }; 
        }

        // 2. Search by Category (Test Case 2)
        if (query.category) {
            // Use Mongoose regex for case insensitivity in category search as well
            filter.category = { $regex: query.category, $options: 'i' }; 
        }

        // 3. Search by Price Range (Test Case 3)
        if (query.minPrice || query.maxPrice) {
            filter.price = {};
            if (query.minPrice) {
                // $gte: Greater than or equal to
                filter.price.$gte = parseFloat(query.minPrice);
            }
            if (query.maxPrice) {
                // $lte: Less than or equal to
                filter.price.$lte = parseFloat(query.maxPrice);
            }
        }
        
        // Execute the dynamic query
        const sweets = await Sweet.find(filter).sort({ name: 1 });
        return sweets;
    }
    /**
     * Updates an existing sweet item.
     * @param {string} id - The MongoDB ID of the sweet item.
     * @param {object} updateData - The fields to update.
     * @returns {Promise<object>} The updated sweet document.
     */
     async updateSweet(id, updateData) {
        // Mongoose findByIdAndUpdate options:
        // { new: true } returns the updated document instead of the original one.
        // { runValidators: true } ensures Mongoose validation rules are applied to updates.
        const updatedSweet = await Sweet.findByIdAndUpdate(
            id,
            updateData,
            { new: true, runValidators: true }
        );

        // Test Case 2 logic: Handle item not found
        if (!updatedSweet) {
            const error = new Error('Sweet item not found');
            error.statusCode = 404;
            throw error;
        }

        return updatedSweet;
    }
    /**
     * Deletes a sweet item from the inventory.
     * @param {string} id - The MongoDB ID of the sweet item to delete.
     * @returns {Promise<boolean>} True if deletion was successful.
     */
     async deleteSweet(id) {
        
        const result = await Sweet.findByIdAndDelete(id);

        // Test Case 2 logic: Handle item not found
        if (!result) {
            const error = new Error('Sweet item not found');
            error.statusCode = 404;
            throw error;
        }

        return true;
    }
    /**
     * Attempts to purchase one unit of a sweet item, decreasing inventory quantity.
     * @param {string} id - The MongoDB ID of the sweet item.
     * @returns {Promise<object>} The updated sweet document.
     */
     async purchaseSweet(id) {
        
        // Use findOneAndUpdate with specific query and update operators for atomic inventory management.
        const updatedSweet = await Sweet.findOneAndUpdate(
            { 
                _id: id, 
                quantity: { $gte: 1 } // Condition: Must have quantity >= 1 (Test Case 1 logic)
            },
            { 
                $inc: { quantity: -1 } // Action: Decrease quantity by 1
            },
            { 
                new: true, 
                runValidators: true 
            }
        );

        if (!updatedSweet) {
            // If the query failed, it's either:
            // 1. Not found (Test Case 2)
            // 2. Quantity was 0 (Test Case 1)
            
            // Check if the sweet exists at all
            const exists = await Sweet.findById(id);

            if (!exists) {
                const error = new Error('Sweet item not found');
                error.statusCode = 404;
                throw error;
            } else {
                // It exists but the purchase failed due to the $gte: 1 condition
                const error = new Error('Sweet is currently out of stock.');
                error.statusCode = 400;
                throw error;
            }
        }

        return updatedSweet;
    }
    /**
     * Restocks a sweet item, increasing inventory quantity by a specified amount.
     * @param {string} id - The MongoDB ID of the sweet item.
     * @param {number} amount - The quantity to add.
     * @returns {Promise<object>} The updated sweet document.
     */
     async restockSweet(id, amount) {
        
        // Use findByIdAndUpdate with $inc for atomic restock
        const updatedSweet = await Sweet.findByIdAndUpdate(
            id,
            { $inc: { quantity: amount } }, // Action: Increase quantity by 'amount'
            { new: true, runValidators: true } // Return updated doc, run validators
        );

        if (!updatedSweet) {
            // Sweet not found logic
            const error = new Error('Sweet item not found');
            error.statusCode = 404;
            throw error;
        }

        return updatedSweet;
    }
    /**
     * Retrieves a single sweet item by ID.
     * @param {string} id - The MongoDB ID of the sweet item.
     * @returns {Promise<object>} The sweet document.
     */
     async getSweetById(id) {
        
        const sweet = await Sweet.findById(id);

        // Test Case 2 logic: Handle item not found
        if (!sweet) {
            const error = new Error('Sweet item not found');
            error.statusCode = 404;
            throw error;
        }

        return sweet;
    }
}

module.exports = new SweetService();