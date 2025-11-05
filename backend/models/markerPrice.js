const mongoose = require('mongoose');

const marketPriceSchema = new mongoose.Schema({
    commodity:{trype:String, required: true},
    locality:{type:String, required: true},
    pricePerKg:{type:Number, required: true},
    souce:{type:String, enum:['AGMARKET','Manul'], default:'AGMARKET'},
    date:{type:date, default:Date.now}
});

module.exports = mongoose.model('MarketPrice',marketPriceSchema);