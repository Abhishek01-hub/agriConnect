const model = require('../models');
const Order = model.Order;
const OrderItem = model.OrderItem;
const VendorProduct = model.VendorProduct;
const Payment = model.Payment;
const mongoose = require('mongoose')


const purchaseFromVendor = async (req, res) => {
  const { address, items } = req.body;
  const customerId = req.user._id;
  const locality = req.user.locality;

  try {
    let totalAmount = 0;
    let vendorId;
    const orderItems = [];

    for (const item of items) {
      const product = await VendorProduct.findById(item.vendorProductId);
      if (!product) {
        return res.status(404).json({ message: `Product not found` });
      }

      if (product.quantity < item.quantity) {
        return res.status(400).json({ message: `Insufficient stock for ${product.name}` });
      }

      //  Prevent duplicate purchase of same product by same customer
      const alreadyPurchased = await OrderItem.findOne({
        userProductId: product._id,
        buyerId: customerId
      });

      if (alreadyPurchased) {
        return res.status(409).json({ message: `You have already purchased ${product.name}` });
      }

      vendorId = product.vendorId;
      const subTotal = item.quantity * product.pricePerUnit;
      totalAmount += subTotal;

      orderItems.push({
        productId: product._id,
        quantity: item.quantity,
        pricePerUnit: product.pricePerUnit,
        subTotal
      });

      // Update product quantity and status
      product.quantity -= item.quantity;
      product.status = product.quantity === 0 ? 'sold' : 'partial';
      await product.save();
    }

    // Create order
    const order = new Order({
      userId:customerId,
      totalAmount,
      locality,
      address
    });
    await order.save();

    // Create order items
    for (const item of orderItems) {
      await OrderItem.create({
        ...item,
        orderId: order._id,
        buyerId: customerId,
        sellerId: vendorId
      });
    }

    // Create payment
    await Payment.create({
      orderId: order._id,
      from: customerId,
      to: vendorId,
      amount: totalAmount,
      status: 'Successful'
    });

    res.status(201).json({ message: 'Order placed successfully', orderId: order._id });
  } catch (err) {
    res.status(500).json({ message: 'Order failed', error: err.message });
  }
};

const getCustomerExpenditureAnalytics = async (req,res) => {
  try{
    const customerId = req.user._id;

    const spend = await Order.aggregate([
      {$match: { userId:customerId}},
      {
        $group: {
          _id:{
            day: {$dayOfMonth: '$createdAt'},
            month:{$month: '$createdAt'},
            year: {$year: '$createdAt'}
          },
          totalSpent: {$sum:'$totalAmount'},
          orderCount: {$sum:1}
        }
      },
      {$sort: {'_id.year':-1, '_id.month':-1, '_id.day':-1}}
    ]);

    res.status(200).json({message:'Customer expenditure analytics',data:spend});
  }catch(err){
    res.status(500).json({message:`Failed to fetch vendor sales`,error:err.message});
  }
};

module.exports = { purchaseFromVendor, getCustomerExpenditureAnalytics};