const express = require('express');
const User = require('../models/User.js');
const router = express.Router();
const passport = require('passport');
const {saveRedirectUrl,isLoggedIn}=require('../middleware.js');
const userController = require('../controllers/user.js');
router
.route('/signup')
.get(userController.renderSignupForm)
.post(userController.signup);

router
.route('/login')
.get(userController.renderLoginForm)
.post(saveRedirectUrl,passport.authenticate("local",{failureRedirect:"/login",failureFlash:true}),
userController.login);

router.get('/logout',(req,res)  =>{
    req.logout((err)=>{
        if(err){
            return next(err);
        }
        req.flash("success","logout out successfully");
        res.redirect('/listing');
    })
})
module.exports=router;