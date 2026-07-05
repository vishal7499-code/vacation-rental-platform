const express = require('express');
const router = express.Router({mergeParams:true});
const Review=require('../models/review');
const ExpressError=require('../ExpressError');
const wrapAsync=require('../Utils/wrapAsync');
const Listing = require('../models/listing');
const { listingSchema,reviewSchema } = require('../schema');
const methodOverride = require('method-override');
const {isLoggedIn,isOwner, isReviewAuthor}= require('../middleware.js');
const controllers = require('../controllers/review.js');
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
router.post('/',isLoggedIn,validateReview,wrapAsync(controllers.create));
// Delete Review
router.delete('/:reviewId',isLoggedIn,isReviewAuthor,wrapAsync(controllers.delete))
module.exports=router;