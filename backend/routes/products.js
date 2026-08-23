const express = require('express');
const router = express.Router();
const productController = require('../controllers/productController');

router.get('/', productController.getAllProducts);
router.get('/categories', productController.getCategories);
router.get('/offers', productController.getOffers);
router.get('/:id', productController.getProductById);

module.exports = router;
