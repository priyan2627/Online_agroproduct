const express = require('express');
const router = express.Router();
const orderController = require('../controllers/orderController');
const { verifyToken, optionalToken } = require('../middleware/auth');

router.post('/', verifyToken, orderController.createOrder);
router.get('/', verifyToken, orderController.getUserOrders);
router.get('/track/:id', optionalToken, orderController.trackOrder);
router.get('/:id', verifyToken, orderController.getOrderById);

module.exports = router;
