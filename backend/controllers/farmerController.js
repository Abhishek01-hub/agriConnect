const FarmerProduct = require('../models/farmerProduct');
const model = require('../models/')
const VendorProduct = model.VendorProduct
const mongoose = require('mongoose')

const createFarmerProduct = async (req,res) => {
    const {name,pricePerUnit,quantity,category,locality,address} = req.body
    const farmerId = req.user._id;

    try{
        const farmerProduct = new FarmerProduct({
        name,
        // marketPriceSnapshot:0,
        pricePerUnit,
        quantity,
        category,
        locality,
        address,
        farmerId
    });
    await farmerProduct.save();
    res.status(201).json({message:`Product listing successfull`,product:farmerProduct})

    }catch(err){
        res.status(400).json({message:`Product listing failed`,error:err.message})
    }
};

const getMyFarmerProducts = async (req,res) => {
    const farmerId = req.user._id;

    try{
        const product = await FarmerProduct.find({farmerId});
        res.status(200).json({message:`Farmer product`,product})

    }catch(err){
        res.status(404).json({message:`Failed to fetch farmer product`})
    }
};

const updateFarmerProduct = async (req,res) => {
    const {productId} = req.params
    const farmerId = req.user._id;

    try{
        const updatedProduct = await FarmerProduct.findOneAndUpdate(
        {_id:productId,farmerId},
        req.body,
        {new:true}
    )
    if(!updatedProduct) return res.status(404).json({message:`Failed to update products`});

    res.status(200).json({message:`Product has been updated successfully`,product:updatedProduct})
    
    }catch(err){
        res.status(500).json({message:`Update failed`,error:err.message})
    }
};

const deleteFarmerProduct = async (req,res) => {
    const {productId} = req.params
    const farmerId = req.user._id

    try{
        const deleted = await FarmerProduct.findOneAndDelete({_id:productId,farmerId});
        if(!deleted) return res.status(400).json({message:`Product not found or unauthorized`});

        res.status(200).json({message:`Product deleted successfully`,product:deleted})

    }catch(err){
        res.status(500).json({message:`Product deletion failed`})
    }
}

const getFarmerSalesAnalytics = async (req,res) => {
    try{
        const farmerId = req.user._id;

        const sales = await VendorProduct.aggregate([
            {
                $lookup:{
                    from:'farmerproducts',
                    localField:'linkedFarmersProductId',
                    foreignField:'_id',
                    as:'FarmerProduct'
                }
            },
            { $unwind: '$FarmerProduct' },
            { $match: { 'FarmerProduct.farmerId':farmerId } },
            {
                $group: {
                    _id:{
                        day: {$dayOfMonth: '$FarmerProduct.createdAt'},
                        month: {$month: '$FarmerProduct.createdAt'},
                        year:{$year: '$FarmerProduct.createdAt'}
                    },
                    totalQuantity: {$sum: '$quantity'},
                    totalRevenue: {$sum: {$multiply:['$pricePerUnit','$quantity']}}
                }
            },
            {$sort: {'_id.year':-1, '_id.month':-1, '_id.day':-1}}
        ])

        res.status(200).json({message:'Farmer sales analytics', data: sales});

    }catch(err){
        res.status(500).json({message:`Analytics failed`,error:err.message})
    }
};

module.exports = {getFarmerSalesAnalytics,createFarmerProduct,getMyFarmerProducts,updateFarmerProduct,deleteFarmerProduct};