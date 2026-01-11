const Listing = require("./models/listing");
const review = require("./models/review");
module.exports.isLoggedIn = (req,res,next)=>{
        if(!req.isAuthenticated()){
            req.session.redirectUrl=req.originalUrl;
            console.log(req.session.redirectUrl);   
        req.flash("error","you must be logged in");
     return res.redirect('/login');
    }
    next();
}
module.exports.saveRedirectUrl=(req,res,next)=>{
    if(req.session.redirectUrl){
        res.locals.redirectUrl=req.session.redirectUrl;
    }
    next();
};

module.exports.isOwner= async (req,res,next)=>{
    let {id}=req.params;
   let listing = await Listing.findById(id);
   if(!listing.owner._id.equals(res.locals.currUser._id)){
    req.flash("error","You have no permission");
    return  res.redirect(`/listing/${id}`);
   }
   next();
}
module.exports.isReviewAuthor = async(req,res,next)=>{
    let {id,reviewId}=req.params;
    let Review = await review.findById(reviewId);
    if(!Review.author.equals(res.locals.currUser._id)){
        console.log(Review.author);
        req.flash('error',"you have no permission");
  return  res.redirect(`/listing/${id}`);
    }
    next();
}