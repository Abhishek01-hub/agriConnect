const express = require('express')
const router = express.Router()
const authMiddleware = require('../middleware/authMiddleware')
const roleMiddleware = require('../middleware/roleMiddleware')
const {getAvailableProducts} =  require('../controllers/productController')

router.get('/',authMiddleware,roleMiddleware(['farmer','customer','vendor']),getAvailableProducts);

module.exports = router;