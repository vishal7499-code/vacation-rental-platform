const mongoose = require('mongoose');
const Schema = mongoose.Schema;
const User = require('./User');
const reviewSchema = new Schema({
    Comment:String,
    Rating:{
        type:Number,
        min:1,
        max:5
    },
    CreateAt:{
        type:Date,
        default:Date.now
    },
    author:{
type:mongoose.Schema.Types.ObjectId,
ref:'User',
    }
})

module.exports=mongoose.model('Review',reviewSchema);