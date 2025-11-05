/*const cron = require('node-cron')
const fetchAndStoreMarketPrice = require('./fetchMarketPrice')

const commodities = ['Tomato','Potato','Wheat','Onion']
const localities = ['Tumakuru','Bengaluru']
cron.schedule('0 7 * * *', () => {
    commodities.forEach(commodity => {
        localities.forEach(locality => 
            fetchAndStoreMarketPrice(commodity,locality)
        )
    })
});*/