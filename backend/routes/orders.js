const express = require('express');
const router = express.Router();
const authMiddleware = require('../middleware/authMiddleware')
const roleMiddleware = require('../middleware/roleMiddleware')
const {getOrdersByUser, getOrderDetails, getDashboardByRole} = require('../controllers/orderController');

router.get('/orders',authMiddleware,roleMiddleware(['customer','vendor','farmer']),getOrdersByUser);

router.get('/order/:orderId',authMiddleware,roleMiddleware(['farmer','vendor','customer']),getOrderDetails);

router.get('/dashboard',authMiddleware,roleMiddleware(['farmer','vendor','customer']),getDashboardByRole);

module.exports = router;
