const express = require('express')
const authRouter = express.Router()
 const {validateSignUpData} = require('../utils/validator')
  const User  =  require('../models/user') 
   const bcrpyt = require('bcrypt')


//To signup for the user
authRouter.post('/signup', async (req,res)=>{
   

    //first of all validate the data by manually
    try{
    validateSignUpData(req)
   console.log(req.body)

   //extracting data from req.body
   const {firstName,lastName,emailId,password,age,gender,photoURL,about,skills} = req.body


    //Password hashing

    const passwordHash = await bcrpyt.hash(password,10)
    console.log(passwordHash)




   //it is by manual

   //creating a new instance of user model
   //   const user =  new User({
   //    firstName:"Virat",
   //    lastName:"lodu",
   //    age:"38",
   //    emailId:"virat@gmail.com",
   //    password:"bharat@123",
   //   }) 

   //It IS FROM API

   //creating a new instance of user model
   const user =  new User({
    firstName,
    lastName,
    emailId,
    password:passwordHash,
    age,
    gender,
    about,
    photoURL,
    skills
   })

     //always try to  handle DB Operations in an try catch block to avoid the server crashes
     
      const savedUser= await user.save()
      const token = await savedUser.getJWT()
      res.cookie("token",token,{
            expires:new Date(Date.now()+5*3600000) // it basically expires in 5  hour
           })
      res.json({message:"User added succesfully ", data:savedUser})
       
     }catch(err){
      res.status(400).send("Error:" + err.message);
     }
   })

authRouter.post('/login',async (req,res)=>{
      
      try{
        const {emailId,password}=  req.body

        const user = await User.findOne({emailId:emailId})
        if(!user){
          throw new Error("Invalid credentials")
        }
        
        //it is also ok 
       // const isPasswordValid = await bcrpyt.compare(password,user.password);

       //it is industry standard mongoose schema method
        const isPasswordValid = await user.validatePassword(password) // in this we are using user variable for then attach function so {this keyword} will refer to that particular user 
        if(isPasswordValid){
          //create a jwt token

          //IT IS ALSO OK
          //const token = await jwt.sign({_id:user._id},"BHARATinder$666",{expiresIn:"5h"})
           
          //it is industry standard
          const token = await user.getJWT() // in this we are using user variable for then attach function so {this keyword} will refer to that particular user 
          

          //sending token with cookies for after login updates
           res.cookie("token",token,{
            expires:new Date(Date.now()+5*3600000) // it basically expires in 5  hour
           })
           res.send(user)
        }else{
          throw new Error("Invalid credentials")
        }
      }catch (err){
        res.status(400).send("ERROR :" + err.message)
      }
   })

authRouter.post('/logout',async(req,res)=>{
    res.cookie("token",null,{
        expires:new Date(Date.now())
    })
    res.send("Logout succesfull")

})

module.exports = authRouter;