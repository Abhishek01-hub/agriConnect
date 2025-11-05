const Order = require("../models/order");
const {getFarmerSalesAnalytics} = require('./farmerController')
const {getVendorExpenditureAnalytics,getVendorSalesAnalytics} = require('./vendorController')
const {getCustomerExpenditureAnalytics} = require('./customerController')
const OrderItem = require('../models/orderItem')

const getOrdersByUser = async (req,res) => {
    try{
        let userId = req.user._id;
        let orders = await Order.find({userId});

       if(!orders.length) return res.status(404).json({message:`No orders found for this user`})

        res.status(200).json({message:`Orders fetched successfully`,orders})

    }catch(err){
        res.status(500).json({message:`Failed to fetch user orders`,error:err.message})
    }
};

const getDashboardByRole = async (req,res) => {
    const role = req.user.role;

    try{
        if(role === 'farmer') return getFarmerSalesAnalytics(req,res);
        if(role === 'vendor'){
            const sales = await getVendorSalesAnalytics(req,res);
            const purchase = await getVendorExpenditureAnalytics(req,res);
            return res.status(200).json({sales,purchase});
        }
        if(role === 'customer') return getCustomerExpenditureAnalytics(req,res);

        return res.status(403).json({message:`Unauthorized role for dashboard`});

    }catch(err){
        res.status(500).json({message:`Dashboard generation failed`,error:err.message})
    }
};

const getOrderDetails = async (req,res) => {
    const {orderId} = req.params;

    try{
        const order = await Order.findById(orderId);
        if(!order) return res.status(404).json({message:`Order not found`});

        const items = await OrderItem.find({orderId});
        res.status(200).json({order,items});

    }catch(err){
        res.status(500).json({message:`Failed to fetch order details`});
    }
};

module.exports = {getOrdersByUser,getDashboardByRole,getOrderDetails}