const mongoose = require('mongoose');
const Listing = require('../models/listing');
let { data: initData } = require('./data');

async function initDB() {
    try {
        await Listing.deleteMany({});
         initData.data= initData.map((obj)=>({...obj,owner:'695ca996c1e426f5330482cd'}));
        const inserted = await Listing.insertMany(initData);
        console.log(`Inserted ${inserted.length} listings`);
    } catch (err) {
        console.error('Error inserting initial data', err);
       
    }
}

async function main() {
    await mongoose.connect('mongodb://localhost:27017/walshdb');
}

main().then(async () => {
    console.log('Connected to MongoDB for data initialization');
    try {
        await initDB();
        console.log('Data initialization complete');
    } catch (err) {
        console.error('Error during data initialization', err);
    } finally {
        await mongoose.disconnect();
    }
}).catch(err => {
    console.error('Error connecting to MongoDB', err);
});
