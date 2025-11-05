const model = require('../models');
const FarmerProduct = model.FarmerProduct;
const VendorProduct = model.VendorProduct
const Order = model.Order;
const OrderItem = model.OrderItem;
const Payment = model.Payment;
const mongoose = require('mongoose')

const purchaseFromFarmer = async (req, res) => {
  const { productId } = req.params;
  const { quantity } = req.body;
  const vendorId = req.user._id;

  if (!mongoose.Types.ObjectId.isValid(productId)) {
    return res.status(400).json({ message: 'Invalid product Id format' });
  }

  try {
    const farmerProduct = await FarmerProduct.findById(productId);
    if (!farmerProduct || farmerProduct.quantity < quantity) {
      return res.status(404).json({ message: 'Insufficient stock or product not found' });
    }

    // ✅ Prevent duplicate vendor listing for same farmer product
    const existingVendorProduct = await VendorProduct.findOne({
      vendorId,
      linkedFarmersProductId: productId
    });

    if (existingVendorProduct) {
      return res.status(409).json({ message: 'You have already purchased this farmer product' });
    }

    // Create vendor product
    const vendorProduct = new VendorProduct({
      name: farmerProduct.name,
      pricePerUnit: farmerProduct.pricePerUnit,
      quantity,
      category: farmerProduct.category,
      locality: farmerProduct.locality,
      address: farmerProduct.address,
      vendorId,
      linkedFarmersProductId: productId,
      status: 'available'
    });
    await vendorProduct.save();

    const totalAmount = quantity * farmerProduct.pricePerUnit;

    // Create order
    const order = new Order({
      userId: vendorId,
      totalAmount,
      locality: farmerProduct.locality,
      address: farmerProduct.address
    });
    await order.save();

    // Create order item
    const orderItem = new OrderItem({
      orderId: order._id,
      productId: farmerProduct._id,
      quantity,
      pricePerUnit: farmerProduct.pricePerUnit,
      subTotal: totalAmount,
      buyerId: vendorId,
      sellerId: farmerProduct.farmerId
    });
    await orderItem.save();

    // Create payment
    const payment = new Payment({
      orderId: order._id,
      from: vendorId,
      to: farmerProduct.farmerId,
      amount: totalAmount,
      status: 'Successful'
    });
    await payment.save();

    // Update farmer product quantity and status
    farmerProduct.quantity -= quantity;
    farmerProduct.status = farmerProduct.quantity === 0 ? 'sold' : 'partial';
    await farmerProduct.save();

    res.status(201).json({ message: 'Purchase Successful', vendorProduct });
  } catch (err) {
    res.status(500).json({ message: 'Purchase Failed', error: err.message });
  }
};

const getVendorProduct = async (req,res) => {
    const vendorId = req.user._id

    try{
        const vendorProduct = await VendorProduct.find({vendorId})
        if(!vendorProduct || vendorProduct.length === 0) return res.status(404).json('No products available');
        res.status(200).json({message:`vendor product fetched successfully `,vendorProduct})

    }catch(err){
        res.status(500).json({message:`Couldn't fetch vendor products`,error:err.message})
    }
};

const getVendorSalesAnalytics = async (req,res) => {
    try{
        const vendorId = req.user._id;
        const sales = await OrderItem.aggregate([
            {
                $lookup: {
                    from: 'vendorproducts',
                    localField: 'productId',
                    foreignField:'_id',
                    as:'VendorProduct'
                }
            },
            {$unwind: '$VendorProduct'},
            {$match: {'VendorProduct.vendorId': vendorId}},
            {
                $group: {
                    _id:{
                        day:{$dayOfMonth:'$VendorProduct.createdAt'},
                        month:{$month: '$VendorProduct.createdAt'},
                        year:{$year:'$VendorProduct.createdAt'}
                    },
                    totalQuantitySold: {$sum: '$quantity'},
                    totalRevenue: {$sum: '$subTotal'}
                }
            },
            {$sort: {'_id.year':-1 , '_id.month':-1, '_id.day':-1}}
        ])
        res.status(200).json({message:`Vendor sales analytics`, data: sales});

    }catch(err){
        res.status(500).json({message:`vendor sales analytics failed`,error:err.message})
    }
};

const getVendorExpenditureAnalytics = async (req,res) => {
    try{
        const vendorId = req.user._id;

        const purchase = await VendorProduct.aggregate([
            {$match: {vendorId}},
            {
                $group: {
                    _id:{
                        day: {$dayOfMonth: '$createdAt'},
                        month: {$month: '$createdAt'},
                        year:{$year: '$createdAt'}
                    },
                    totalQuantityPurchased: {$sum: '$quantity'},
                    totalSpent: {$sum: {$multiply:['$pricePerUnit','$quantity']}}
                }
            },
            {$sort:{'_id.year':-1, '_id.month':-1, '_id.day':-1}}
            
        ]);
        res.status(200).json({message:'Vendor expenditure analytics',data:purchase})

    }catch(err){
        res.status(500).json({message:`Analytics failed`,error:err.message})
    }
};

module.exports = { getVendorSalesAnalytics,getVendorExpenditureAnalytics,purchaseFromFarmer,getVendorProduct};
