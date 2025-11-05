const mongoose = require('mongoose');

const paymentSchema = new mongoose.Schema({
    orderId:{type:mongoose.Schema.Types.ObjectId, ref:'Order', required: true},
    from:{type:mongoose.Schema.Types.ObjectId, ref:'User', required: true},
    to:{type:mongoose.Schema.Types.ObjectId, ref:'User', required: true},
    amount:{type: Number, required: true},
    status:{type:String, enum:['Pending','Successful','Failed'], default:'Successful'}
}, {timestamps: true});

module.exports = mongoose.model('Payment', paymentSchema);