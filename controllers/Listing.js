const Listing = require('../models/listing.js');

//index route
module.exports.index = async (req, res) => {
    let allListing = await Listing.find();
    res.render('listing/index', { listings: allListing });
}

//new route
module.exports.new = (req, res) => {
    res.render('listing/new');
}

//show route
module.exports.show = async (req, res, next) => {
    try {
        let id = req.params.id;
        const listings = await Listing.findById(id).populate({path:'reviews',populate:{path:'author'}}).populate('owner');
        
        // 1. Check if listing exists BEFORE reading properties like .owner
        if (!listings) {
            req.flash("error", "Listing you requested for does not exist!"); // Optional: if using flash
            return res.redirect("/listing"); 
            // OR if using custom error handler: return next(new ExpressError("Listing not found", 404));
        }

        console.log(listings.owner.id);
        res.render('listing/show', { listings: listings });
    } catch (err) {
        next(err); // Passes any casting/database errors to your Express error handler
    }
}

//create route
module.exports.create = async (req, res) => {
    const listingData = req.body.listing || {};
    listingData.owner = req.user.id;
    
    if (req.file) {
        listingData.image = { filename: req.file.filename, url: req.file.path };
    }
    
    if (listingData.price) listingData.price = Number(listingData.price);
    
    let newListing = await Listing.create(listingData);
    res.redirect(`/listing/${newListing._id}`);
}

//edit route
module.exports.edit = async (req, res, next) => {
    try {
        let id = req.params.id;
        const listings = await Listing.findById(id).populate('reviews').populate('owner');
        
        // 1. Check if listing exists FIRST
        if (!listings) {
            req.flash("error", "Listing you requested for does not exist!");
            return res.redirect("/listing");
        }
      let orginialImg = listings.image.url;
      orginialImg = orginialImg.replace('/upload','/upload/w_250');
        console.log(listings.owner.username);
        res.render('listing/edit', { listings: listings,orginialImg });
    } catch (err) {
        next(err);
    }
}

//update route
module.exports.update = async (req, res) => {
    let { id } = req.params;
    let listingData = { ...req.body.listing };
    listingData.owner = req.user.id;
    
    if (req.file) {
        listingData.image = { filename: req.file.filename, url: req.file.path };
    }
    
    await Listing.findByIdAndUpdate(id, listingData, { new: true });
    res.redirect(`/listing/${id}`);
}

//delete route
module.exports.delete = async (req, res) => {
    let { id } = req.params;
    let deletedListing = await Listing.findByIdAndDelete(id);
    console.log("Deleted:", deletedListing);
    res.redirect('/listing');
}
