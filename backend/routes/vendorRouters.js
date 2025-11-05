const express = require('express');
const router = express.Router();
const  authMiddleware  = require("../middleware/authMiddleware");
const { purchaseFromFarmer,getVendorProduct,getVendorExpenditureAnalytics,getVendorSalesAnalytics } = require('../controllers/vendorController');
const roleMiddleware = require('../middleware/roleMiddleware');


router.get('/products',authMiddleware,roleMiddleware(['vendor']),getVendorProduct);

router.post('/product/:productId', 
    authMiddleware,
    roleMiddleware(['vendor']),
    purchaseFromFarmer
);

router.get('/salesAnalytics',authMiddleware,roleMiddleware(['vendor']),getVendorSalesAnalytics);

router.get('/expenditureAnalytics',authMiddleware,roleMiddleware(['vendor']),getVendorExpenditureAnalytics);

module.exports = router;