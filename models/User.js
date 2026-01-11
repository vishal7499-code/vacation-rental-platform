const mongoose = require('mongoose');
const Schema = mongoose.Schema;
const passportLocalMongoose=require('passport-local-mongoose');
// Define the User schema
const User = new Schema({
    email: {
        type: String,
        required: true,
        unique: true // It's good pract ice to make emails unique
    }
});

// Apply the passport-local-mongoose plugin to the User schema
User.plugin(passportLocalMongoose.default);

// Export the Mongoose model
module.exports = mongoose.model('User', User);
