const {FarmerProduct,VendorProduct} = require('../models')

const getAvailableProducts = async (req,res) => {
    const role = req.user.role;
    const locality = req.user.locality;
    
    try{
        if(role === 'vendor') {
            const products = await FarmerProduct.find({
                status:{$in:['partial','available']}
            })
            res.status(200).json({message:'farmer products fetched',products})
        }
        else if(role === 'customer') {
            const products = await VendorProduct.find({
                status:{$in:['partial','available']},
                locality
            })

            const otherLocalityProducts = await VendorProduct.find({
                status:{$in:['partial','available']},
                locality:{$ne:locality}
            })
            res.status(200).json({message:`vednor products fetched`,products,otherLocalityProducts})
        }

        res.status(403).json({message:`Insufficient role`})
    }catch(err){
        res.status(500).json({message:`Failed to fetch products`,error:err.message})
    }
}

module.exports = {getAvailableProducts};