const express = require('express')
const router = express.Router()
const authMiddleware = require('../middleware/authMiddleware')
const {purchaseFromVendor,getCustomerExpenditureAnalytics} = require('../controllers/customerController')
const roleMiddleware = require('../middleware/roleMiddleware');

router.post('/purchase',authMiddleware,roleMiddleware(['customer']),purchaseFromVendor);

router.get('/expenditureAnalytics',authMiddleware,roleMiddleware(['customer']),getCustomerExpenditureAnalytics);

module.exports = router