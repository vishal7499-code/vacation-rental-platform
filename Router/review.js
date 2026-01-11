const express = require('express');
const router = express.Router({mergeParams:true});
const Review=require('../models/review');
const ExpressError=require('../ExpressError');
const wrapAsync=require('../Utils/wrapAsync');
const Listing = require('../models/listing');
const { listingSchema,reviewSchema } = require('../schema');
const methodOverride = require('method-override');
const validateReview = (req,res,next)=>{
    let {error}=reviewSchema.validate(req.body);
    if(error){
  let errMsg = error.details.map((el) => el.message).join(", ");
          throw new ExpressError(errMsg,400);
          
    }
    else{
      next();
    }
}
//add review
router.post('/',validateReview,wrapAsync(async(req,res)=>{
    
    const listing=await Listing.findById(req.params.id);
    const review=new Review(req.body.review);   
    listing.reviews.push(review);
    await review.save();
    await listing.save();
   
  res.redirect(`/listing/${listing._id}`);
}));
// Delete Review
router.delete('/:reviewId',wrapAsync(async(req,res)=>{
let {id,reviewId}=req.params;
await Listing.findByIdAndUpdate(id,{$pull:{reviews:reviewId}})
await Review.findByIdAndDelete(reviewId);
res.redirect(`/listing/${id}`);

}))
module.exports=router;