const path = require('path');
require('dotenv').config({ path: path.join(__dirname, '../.env') });

const mongoose = require('mongoose');
const Listing = require('../models/listing');
let { data: initData } = require('./data');

// 1. Get the connection string from environment variables
const dbUrl = process.env.ATLAS_URL;

// 2. Define the main function to handle the database connection sequence
async function main() {
    try {
        console.log("Connecting to MongoDB...");
        await mongoose.connect('mongodb://127.0.0.1:27017/Airbnb');
        console.log("Connected to MongoDB successfully!");
        
        // ONLY run initDB AFTER the connection is fully successful
        await initDB();
        
    } catch (err) {
        console.error("Error connecting to MongoDB:", err);
    } finally {
        // Disconnect gracefully once the script finishes its work
        await mongoose.disconnect();
        console.log("Disconnected from MongoDB.");
    }
}

// 3. Define the database initialization logic
async function initDB() {
    try {
        // Clear existing data
        await Listing.deleteMany({});
        console.log("Cleared existing listings.");

        // Fix the mapping logic: map directly over the array and assign to a new variable
        const processedData = initData.map((obj) => ({
            ...obj,
            owner: '6a475af726d3a054c12dbdf3' // Assigns owner ID to every object
        }));

        // Insert the processed data
        const inserted = await Listing.insertMany(processedData);
        console.log(`Inserted ${inserted.length} listings successfully.`);
        
    } catch (err) {
        console.error('Error inserting initial data:', err);
    }
}

// 4. Execute the application entry point
main();
