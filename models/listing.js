const mongoose = require('mongoose');
const Schema = mongoose.Schema;
const Review=require('./review'); 
const User = require('./User');
 const listingSchema = new Schema({
   title: { type: String, required: true },
   description: { type: String, required: true },
   image: {
     filename: { type: String, default: 'listingimage' },
     url: {
       type: String,
       required: true,
       default:
         'https://images.unsplash.com/photo-1552733407-5d5c46c3bb3b?auto=format&fit=crop&w=800&q=60',
     },
   },
   price: { type: Number, required: true },
   location: { type: String, required: true },
   country: { type: String, required: true },
   reviews:[
    { type: mongoose.Schema.Types.ObjectId, ref: 'Review' }
   ],
   owner:{
type:mongoose.Schema.Types.ObjectId,
ref:'User',
   },
 });

module.exports = mongoose.model('listing', listingSchema);
listingSchema.post("findOneAndDelete",async (listing)=>{
  if(listing){
    await Review.deleteMany({reviews:{$in:listing.reviews}});
  }
})