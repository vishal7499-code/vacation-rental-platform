const mongoose = require('mongoose');
const Schema = mongoose.Schema;
const Review=require('./review'); 
const User = require('./User');
 const listingSchema = new Schema({
   title: { type: String, required: true },
   description: { type: String, required: true },
   image: {
     filename: { type: String, default: 'listingimage' },
     url: { type: String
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

module.exports = mongoose.model('Listing', listingSchema);
listingSchema.post("findOneAndDelete",async (listing)=>{
  if(listing){
    await Review.deleteMany({reviews:{$in:listing.reviews}});
  }
})