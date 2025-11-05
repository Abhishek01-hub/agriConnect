const express = require('express');
const dotenv = require('dotenv');
const cors = require('cors');
const connectDB = require('./config/db');
const authRouter = require('./routes/authRoutes');
const FarmerRouter = require('./routes/farmerRoutes') 
const VendorRouter = require('./routes/vendorRouters')
const CustomerRouter = require('./routes/customerRoutes')
const ProductRouter = require('./routes/product')
const OrderRouter = require('./routes/orders')
const PaymentRouter = require('./routes/payments')
const fetchAndStoreMarketPrice = require('./utils/fetchMarketPrice');
// require('./utils/marketPriceCron');

const app = express();
dotenv.config();
connectDB()

const PORT = process.env.PORT || 5000;

app.use(cors());
app.use(express.json());

// const commodities = ['Tomato','Potato','Wheat','Onion']
// const localities = ['Tumakuru', 'Bengaluru']

// commodities.forEach(commodity => {
//     localities(locality => {
//         fetchAndStoreMarketPrice(commodity,locality);
//     })
// })

app.use('/api/auth',authRouter);
app.use('/api/farmer',FarmerRouter);
app.use('/api/vendor',VendorRouter);
app.use('/api/customer',CustomerRouter);
app.use('/api/products',ProductRouter)
app.use('/api/order',OrderRouter);
app.use('/api/payment',PaymentRouter)

app.get('/',(req,res)=>{
    res.status(200).json({
        message: "Welcome to home page of agriConnect"
    })
})


app.listen(PORT,()=>{
    console.log(`server is running on http://localhost:${PORT}`)
})