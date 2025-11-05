const express = require('express');
const router = express.Router();
const authMiddleware = require('../middleware/authMiddleware');
const roleMiddleware = require('../middleware/roleMiddleware');
const { createFarmerProduct,
    getMyFarmerProducts,
    updateFarmerProduct,
    deleteFarmerProduct,getFarmerSalesAnalytics
 } = require('../controllers/farmerController');

 const roleVerification = roleMiddleware(['farmer']);

router.post('/product',authMiddleware,roleVerification,createFarmerProduct);

router.get('/products',authMiddleware,roleVerification,getMyFarmerProducts);

router.put('/updateProduct/:productId',authMiddleware,roleVerification,updateFarmerProduct);

router.delete('/deleteProduct/:productId',authMiddleware,roleVerification,deleteFarmerProduct);

router.get('/salesAnalytics',authMiddleware,roleMiddleware(['farmer']),getFarmerSalesAnalytics);

module.exports = router;