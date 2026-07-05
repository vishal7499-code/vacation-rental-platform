const express = require('express');
const router = express.Router();
const Listing = require('../models/listing');
const wrapAsync = require('../Utils/wrapAsync');
const ExpressError = require('../ExpressError');
const { listingSchema, reviewSchema } = require('../schema');
const User = require('../models/User.js')
const multer = require('multer');
const { storage } = require('../cloudConfig');
const upload = multer({ storage });
const controllers= require('../controllers/Listing.js');


// Listing Validation Middlewarxe 
const validateListing = (req, res, next) => {
    let { error } = listingSchema.validate(req.body);
    if (error) {
        let errMsg = error.details.map((el) => el.message).join(", ");
        throw new ExpressError(errMsg, 400);
    } else {
        next();
    }
};


router
.route('/')
// INDEX ROUTE
.get(wrapAsync(controllers.index))
// CREATE ROUTE 
.post(upload.single('listing[image]'), validateListing, wrapAsync(controllers.create));

// NEW ROUTE (Must stay above /:id)
router.get('/new',controllers.new);

// EDIT ROUTE
router.get('/:id/edit', wrapAsync(controllers.edit));

// SHOW ROUTE 
router
.route('/:id')
.get( wrapAsync(controllers.show))
// UPDATE ROUTE
.put( upload.single('listing[image]'), validateListing, wrapAsync(controllers.update))
// DELETE ROUTE
.delete(wrapAsync(controllers.delete));

module.exports = router;
