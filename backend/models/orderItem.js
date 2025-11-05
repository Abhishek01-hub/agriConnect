const mongoose = require('mongoose');

const orderItemSchema = new mongoose.Schema({
    orderId:{type:mongoose.Schema.Types.ObjectId, ref:'Order', required: true},
    productId:{type:mongoose.Schema.Types.ObjectId, ref:'vendorProduct', required: true},
    quantity:{type:Number, required: true},
    pricePerUnit:{type:Number, required: true},
    subTotal:{type: Number, required:true}
}, {timestamps:true});

module.exports = mongoose.model('OrderItem',orderItemSchema);