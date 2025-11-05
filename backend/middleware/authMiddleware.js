const jwt = require('jsonwebtoken');
const User = require('../models/user');

const authMiddleware = async (req,res,next) => {
    console.log('🔐 Auth middleware triggered');
    const token = req.headers.authorization?.split(' ')[1];
    if(!token) return res.status(401).json({message: 'No token provided'});
    
    try{
        const decoded = jwt.verify(token, process.env.JWT_SECRET);
        const user = await User.findById(decoded.id).select('-password');

        if(!user) return res.status(401).json({message:`User not found`});

        req.user = user;
        next();

    } catch (err){
        res.status(401).json({ message: 'Invalid token',error:err.message});
    }
};

module.exports = authMiddleware;