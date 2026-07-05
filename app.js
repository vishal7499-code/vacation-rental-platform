require('dotenv').config()
if(process.env.NODE_ENV !="production"){
    require('dotenv').config()
}   
const express = require('express');
const app = express();
const port = 8080;
const mongoose = require('mongoose');
const path = require('path');
const ejs_mate = require('ejs-mate');
const methodOverride = require('method-override');
const ExpressError=require('./ExpressError');
const wrapAsync=require('./Utils/wrapAsync');
const { wrap } = require('module');
const session = require('express-session');
const MongoStore = require('connect-mongo').default;
const flash = require('connect-flash');
const passport= require('passport');
const User = require('./models/User');
const localStrategy = require('passport-local');
const userRouter = require('./Router/user.js');
const listingRouter = require('./Router/listing.js');
const reviewRouter = require('./Router/review.js');
const dbUrl= process.env.ATLAS_URL;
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

app.use(express.json());    
main().then(() => {
    console.log("Connected to MongoDB");
}).catch(err => {
    console.error("Error connecting to MongoDB", err);
});
function main(){
    return mongoose.connect('mongodb://127.0.0.1:27017/Airbnb'); 
 
}

app.listen(port, () => {    
    console.log(`Server is running on http://localhost:${port}`);
});
app.use(express.urlencoded({ extended: true }));

app.use('/',userRouter);
app.use('/listing',listingRouter)
app.use('/listing/:id/reviews',reviewRouter)



// Home Route
app.get('/',wrapAsync(async (req, res) => {
    let allListing = await Listing.find();
    res.render('listing/index', { listings: allListing });
}));
app.all('{/*splat}',(req,res,next)=>{
next(new ExpressError("Page Not Found",404));
});
//Error Handling Middleware
 app.use((err,req,res,next)=>{
res.render('listing/error',{error:err});
    const { message="Something went wrong", status=500}=err;
    res.status(status).send(message);
});

