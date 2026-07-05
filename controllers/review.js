const Review=require('../models/review');
const Listing = require('../models/listing.js');

//create route 

module.exports.create = async(req,res)=>{
   req.flash("success","Successfully Added a new comment!"); 
    const listing=await Listing.findById(req.params.id);
    const review=new Review(req.body.review);
    review.author=req.user._id;  
    listing.reviews.push(review);
    console.log(listing);
    await review.save();
    await listing.save();
   
  res.redirect(`/listing/${listing._id}`);
}
//delete route
module.exports.delete = async(req,res)=>{
     req.flash("success","Successfully Delete a comment!"); 
let {id,reviewId}=req.params;
await Listing.findByIdAndUpdate(id,{$pull:{reviews:reviewId}})
await Review.findByIdAndDelete(reviewId);
res.redirect(`/listing/${id}`);

}

