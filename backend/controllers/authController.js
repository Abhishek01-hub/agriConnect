const User = require('../models/user');
const bcryptjs = require('bcryptjs');
const generateToken = require('../utils/generateTokens');

const registerUser = async (req,res) => {
    try{
        const {name,email,password,role,locality,address,phone} = req.body;
        const existingUser = await User.findOne({ email});
        if(existingUser){
            return res.status(400).json({message:`User already exists`});
        }
        const hashedPassword = await bcryptjs.hash(password, 10);

        const user = new User({
            name,
            email,
            password: hashedPassword,
            role,
            locality,
            address,
            phone
        });

        await user.save();

        res.status(201).json({
            message: 'Registered Successfully',
            token: generateToken(user),
            user : {id: user._id , name: user.name, role: user.role}
        });

    }catch(err){
        res.status(500).json({message:`Registeration failed `,error: err.message});
    }
};

const loginUser = async (req,res) => {
    try{
        const {email,password} = req.body;

        const knownUser = await User.findOne({email});

        if(!knownUser) return res.status(400).json({message: `User dosen't exists`});

        const isMatch = await bcryptjs.compare(password, knownUser.password);

        if(!isMatch) return res.status(400).json({message:`Invalid Credentials`});

        res.status(200).json({
            message: `Login Successful`,
            token: generateToken(knownUser),
            user: {id: knownUser._id, name: knownUser.name, role: knownUser.role}
        });
    }
    catch(err){
        res.status(500).json({message: `Login Failed due to `,error: err.message});
    }
};

module.exports = { registerUser, loginUser};
