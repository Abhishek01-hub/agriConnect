const express = require('express');
const router = express.Router();
const authMiddleware = require('../middleware/authMiddleware')
const roleMiddleware = require('../middleware/roleMiddleware')
const {getPaymentStatus,getPaymentsByUser} = require('../controllers/paymentController');

router.get('/paymentStatus/:orderId',authMiddleware,roleMiddleware(['vendor','farmer','customer']),getPaymentStatus);

router.get('/payment',authMiddleware,roleMiddleware(['vendor','farmer','customer']),getPaymentsByUser)

module.exports = router;