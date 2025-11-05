// const axios = require('axios');
const MarketPrice = require('../models');

async function fetchAndStoreMarketPrice(commodity, locality) {
    try{
        const response = await axios.get('https://data.gov.in/api-endpoint',
            {
                params:{commodity,
                locality,
                date: new Date().toISOString().split('T')[0]
            },
            headers:{
                'Accept':'application/json',
                'api-key':process.env.AGMARKET_API_KEY
            }
        });

        const pricePreQuintal = response.data.model_price
        const pricePerKg = pricePreQuintal/100

        const marketPrice = new MarketPrice({
            commodity,
            locality,
            pricePerKg,
            source:'AGMARKET',
            date
        });

        await marketPrice.save();

        console.log(` Stored market price for ${commodity} in ${locality}: ₹${pricePerKg}/kg`);


    }catch(err){
        console.log(`Failed to fetch market price`, err.message);
    }
}