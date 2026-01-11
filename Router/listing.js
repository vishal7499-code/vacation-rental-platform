const express= require('express');
const router = express.Router();
const Listing = require('../models/listing');
const wrapAsync=require('../Utils/wrapAsync');
const ExpressError=require('../ExpressError');
const listing = require('../models/listing');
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
router.get('/',wrapAsync( async (req, res) => {
    let allListing = await Listing.find();
    res.render('listing/index', { listings: allListing });
}));


router.get('/new', (req, res) => {
    res.render('listing/new');
});
router.get('/:id', wrapAsync(async (req, res,next) => {
   
    let id = req.params.id;
    const listings = await Listing.findById(id).populate('reviews');
        res.render('listing/show', { listings: listings });
    
}));
    // Home Route
router.get('/',wrapAsync(async (req, res) => {
    let allListing = await Listing.find();
    res.render('listing/index', { listings: allListing });
}));
router.post('/',wrapAsync(async (req, res) => {
let result =listingSchema.validate(req.body);
console.log(result);
if(result.error){
    throw new ExpressError(result.error,400);
}
        const listingData = req.body.listing || {};
        if (listingData.price) listingData.price = Number(listingData.price);
        await Listing.create(listingData);
        res.redirect('/listing');
    
}));

// Edit Route
router.get('/:id/edit', wrapAsync(async (req, res) => {
    let id = req.params.id;
    const listings = await Listing.findById(id);
    res.render('listing/edit', { listings: listings });
}));

// Update Route
router.put('/:id',wrapAsync(async (req,res) => {
        console.log(req.body);
        let { id } = req.params;
        await Listing.findByIdAndUpdate(id, { ...req.body.listing });
        res.redirect(`/listing/${id}`);
    
}));
//Delete Route
router.delete("/:id",async function (req, res) {
        let { id } = req.params;
        let deletedListing = await Listing.findByIdAndDelete(id);
        console.log(deletedListing);
        res.redirect('/listing');

})
module.exports=router;