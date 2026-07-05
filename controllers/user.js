const User = require('../models/User');
module.exports.renderSignupForm =(req,res)=>{
    req.flash("success","Welcome in my website");
    res.render('user/signup.ejs');
};
module.exports.signup= async(req,res)=>{
    try{let {username,email ,password}=req.body;
    const newUser = new User({username,email});
    const RegisteredUser = await User.register(newUser,password);
    req.login(RegisteredUser,(err)=>{
        if(err){
            return next(err);
        }
   req.flash("success","welcome to wanderlust");
    return res.redirect('/listing');
    })
   
       }
    catch(e){
        req.flash("error",e.message);
        res.redirect('/signup');
    }

};
module.exports.renderLoginForm =(req,res)=>{
    res.render('user/login.ejs');
};
module.exports.login =async(req,res)=>{
    req.flash("success","Welcome in my website");
   let redirectUrl = res.locals.redirectUrl || '/listing';
   res.redirect(redirectUrl);
};