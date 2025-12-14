// src/routes/sweet.routes.js

const express = require('express');
const SweetController = require('../controllers/sweet.controller');
const { protect, admin } = require('../middlewares/auth.middleware');

const router = express.Router();

// NOTE: All these routes are PROTECTED
// POST /api/sweets: Add a new sweet (requires authentication)
router.route('/')
    .post(protect, SweetController.createSweet)
    .get(protect, SweetController.listSweets);
// Other protected routes to be added:
// GET /api/sweets
// PUT /api/sweets/:id (protect)
// DELETE /api/sweets/:id (protect, admin)
router.get('/search', protect, SweetController.searchSweets);
router.route('/:id')
    .put(protect, SweetController.updateSweet) // <-- NEW PUT HANDLER
    .get(protect, SweetController.getSweetById) // Good candidate for future TDD step
    .delete(protect, admin, SweetController.deleteSweet); // To be implemented next
router.post('/:id/purchase', protect, SweetController.purchaseSweet);
router.post('/:id/restock', protect, admin, SweetController.restockSweet);

router.get('/', SweetController.getAllSweets);
module.exports = router;