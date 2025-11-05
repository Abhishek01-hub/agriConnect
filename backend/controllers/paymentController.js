const Payment = require('../models/payment')

const getPaymentStatus = async (req,res) => {
    const {orderId} = req.params;

    try{
        const payment = await Payment.findOne({orderId});
        if(!payment) return res.status(404).json({message:`No payment found for this order`});

        res.status(200).json({message:`Payment status fetched`, status:payment.status})

    }catch(err){
        res.status(500).json({message:`Failed to fetch payment status`,error:err.message})
    }
};

const getPaymentsByUser = async (req, res) => {
  const userId = req.user._id;

  try {
    const payments = await Payment.find({
      $or: [{ from: userId }, { to: userId }]
    });

    if (!payments.length) {
      return res.status(404).json({ message: 'No payments found for this user' });
    }

    const paymentDebited = payments.filter(p => p.from.toString() === userId.toString());
    const paymentCredited = payments.filter(p => p.to.toString() === userId.toString());

    res.status(200).json({
      message: 'Payments fetched successfully',
      paymentDebited,
      paymentCredited
    });
  } catch (err) {
    res.status(500).json({ message: 'Failed to fetch payments', error: err.message });
  }
};

module.exports = {getPaymentStatus,getPaymentsByUser};