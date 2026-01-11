require('dotenv').config()
console.log(process.env.SECRET)
if(process.env.NODE_ENV !="production"){
    require('dotenv').config()
}   
const express = require('express');
const app = express();
const port = 8080;
const mongoose = require('mongoose');
const path = require('path');
const Listing = require('./models/listing');
const ejs_mate = require('ejs-mate');
const methodOverride = require('method-override');
const ExpressError=require('./ExpressError');
const wrapAsync=require('./Utils/wrapAsync');
const { wrap } = require('module');
const listing = require('./models/listing');
const { listingSchema,reviewSchema } = require('./schema');
const Review=require('./models/review');
const session = require('express-session');
const MongoStore = require('connect-mongo').default;
const flash = require('connect-flash');
const user= require('./models/User');
const passport= require('passport');
const User = require('./models/User');
const localStrategy = require('passport-local');
const userRouter = require('./Router/user.js');
const {isLoggedIn,isOwner, isReviewAuthor}= require('./middleware.js');
const multer= require('multer');
const {storage}=require('./cloudConfig.js');
const upload = multer({storage});
const dbUrl = process.env.ATLAS_URL;
const store = MongoStore.create({
    mongoUrl:dbUrl,
    crypto:{
        secret:process.env.SECRET,
    },
    touchAfter:24*36000,
    
})
store.on("error",()=>{
    console.log("Error in mongo session store",err);
})
const sessionOptions ={
    store,
    secret:process.env.SECRET,
    resave:false,
    saveUninitialized:true,
    cookie:{
        expires:Date.now()+7*24*60*60*1000,
        maxAge:7*24*60*60*100,
        httpOnly:true
    }
};

app.use(session(sessionOptions));   
app.use(flash());
app.use(passport.initialize());
app.use(passport.session());
passport.use(new localStrategy(User.authenticate()))
passport.serializeUser(User.serializeUser());
passport.deserializeUser(User.deserializeUser());


app.use((req,res,next)=>{
    res.locals.success=req.flash("success");
    res.locals.error=req.flash("error");
    res.locals.currUser=req.user;
    next();
})
app.use(methodOverride('_method'));
app.engine('ejs', ejs_mate);
app.set('view engine', 'ejs');
app.set('views', path.join(__dirname, 'views'));
app.use(express.static(path.join(__dirname, 'public')));
app.use(express.urlencoded({ extended: true }));
app.use(express.json());    
main().then(() => {
    console.log("Connected to MongoDB");
}).catch(err => {
    console.error("Error connecting to MongoDB", err);
});
function main(){
    return mongoose.connect(dbUrl);
}

app.listen(port, () => {    
    console.log(`Server is running on http://localhost:${port}`);
});


// app.get("/demoUser", async (req,res)=>{
//   req.flash("success","List Does not exit");
//     let fakeUser= new User({
//         email:"Rakesh@gmail.com",
//         username:"Acme-student"
//     });

//     let userRegistered=  await User.register(fakeUser,"helloworld");
//     res.send(userRegistered);

  
// })
app.use('/',userRouter);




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


app.get('/listing',wrapAsync( async (req, res) => {

    let allListing = await Listing.find();
    res.render('listing/index', { listings: allListing });
}));


app.get('/listing/new', isLoggedIn,(req, res) => {

    res.render('listing/new');
});
app.get('/listing/:id',wrapAsync(async (req, res,next) => {
 
    let id = req.params.id;
    const listings = await Listing.findById(id).populate({path:'reviews',populate:{path:'author'}}).populate('owner');
    if(!listings){
          req.flash("Error","List Does not exit");
          res.redirect('/listing');  
    }
        res.render('listing/show', { listings: listings });
    
}));

app.post('/listing',isLoggedIn,upload.single('listing[image][url]'),wrapAsync(async (req, res) => {
    const newListing = new Listing(req.body.listing);
    newListing.image.url=req.file.path;
    newListing.image.filename=req.file.filename;
    newListing.owner = req.user._id;
    await newListing.save();
    req.flash('success','New Listing Created');
        res.redirect('/listing');
    
}));
// Edit Route
app.get('/listing/:id/edit',  isLoggedIn,isOwner,wrapAsync(async (req, res) => {
 
    let id = req.params.id;
    const listings = await Listing.findById(id);
    let originalImage =listings.image.url;
    originalImage=originalImage.replace('/upload','/upload/w_250');
    res.render('listing/edit', { listings: listings,originalImage });
}));
//add review
app.post('/listing/:id/reviews',isLoggedIn,validateReview,wrapAsync(async(req,res)=>{
   req.flash("success","Successfully Added a new comment!"); 
    const listing=await Listing.findById(req.params.id);
    const review=new Review(req.body.review);
    review.author=req.user._id;   
    listing.reviews.push(review);
    await review.save();
    await listing.save();
   
  res.redirect(`/listing/${listing._id}`);
}));
// Delete Review
app.delete('/listing/:id/reviews/:reviewId',isLoggedIn,isReviewAuthor,wrapAsync(async(req,res)=>{
     req.flash("success","Successfully Delete a comment!"); 
let {id,reviewId}=req.params;
await Listing.findByIdAndUpdate(id,{$pull:{reviews:reviewId}})
await Review.findByIdAndDelete(reviewId);
res.redirect(`/listing/${id}`);

}))
// Update Route
app.put('/listing/:id',isLoggedIn,upload.single('listing[image][url]'),isOwner,wrapAsync(async (req,res) => {
      
        let { id } = req.params;
     let listing=   await Listing.findByIdAndUpdate(id, { ...req.body.listing });
     console.log(req.file);
        if(typeof req.file !=="undefined"){
        //     let url = req.file.path;
        //     let fileName = req.file.filename;
        //   listing.image = {url,fileName};
            listing.image.url=req.file.path;
          listing.image.filename=req.file.filename;
          await listing.save();
        }

        req.flash("success","Successfully Edit Listing!");
        res.redirect(`/listing/${id}`);
    
}));
//Delete Route
app.delete("/listings/:id", isLoggedIn,isOwner,async function (req, res) {
        let { id } = req.params;
        let deletedListing = await Listing.findByIdAndDelete(id);
        console.log(deletedListing);
        res.redirect('/listing');

    })
    // Home Route
app.get('/',wrapAsync(async (req, res) => {
    let allListing = await Listing.find();
    res.render('listing/index', { listings: allListing });
}));
// // app.all('*',(req,res,next)=>{
// //     next(new ExpressError("Page Not Found",404));
// // });
//Error Handling Middleware
 app.use((err,req,res,next)=>{
res.render('listing/error',{error:err});
    // const { message="Something went wrong", status=500}=err;
    // res.status(status).send(message);
});

