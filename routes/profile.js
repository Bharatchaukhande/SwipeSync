const express = require('express')
const profileRouter = express.Router()
const {userAuth} = require('../middlewares/auth')
const {validateEditProfileData} = require('../utils/validator')
const bcrypt = require('bcrypt');
const validator = require('validator')



profileRouter.get('/profile/view',userAuth,async (req,res)=>{
          try{
          const user = req.user
          if(!user){
            throw new Error('User not found')
          }
          res.send(user)
        }catch(err){
          res.status(400).send('ERROR:' + err.message)
        }
   })

profileRouter.patch('/profile/edit',userAuth,async (req,res)=>{

  try{
    if(!validateEditProfileData(req)){
      throw new Error('Invalid Edit Request')
    }
    const loggedInUser = req.user
   

    Object.keys(req.body).forEach(key => loggedInUser[key] = req.body[key])
   
   await loggedInUser.save()

   //it is ok
  //  res.send(`${loggedInUser.firstName} your profile updated succesfully!`)

   //it is good way to send data back bcz data should always in json if we have to resonse using api
   res.json({ 
    message :`${loggedInUser.firstName} your profile updated succesfully `,
    data: loggedInUser
  })

  }catch (err){
    res.status(400).send("ERROR :" + err.message)
  }

})

profileRouter.patch('/profile/password',userAuth,async(req,res)=>{
 try{
   const allowedPasswordFields = ["emailId","password","newPassword"]

    const isEditAllowed =  Object.keys(req.body).every(field => allowedPasswordFields.includes(field))
    if(!isEditAllowed){
      throw new Error("Invalid Edit Field")
    }
     const{emailId,password,newPassword}= req.body
     const user = req.user

    if(emailId !== user.emailId){
      throw new Error("Email is not valid")
    }

     const isPasswordValid = await user.validatePassword(password)
     if(!isPasswordValid){
      throw new Error("Password is not valid")
     }
     if (!validator.isStrongPassword(newPassword)){
         throw new Error('Please enter a strong password')
     }
     const passwordHash = await bcrypt.hash(newPassword,10)
     

     user.password = passwordHash
     await user.save() 
     
     res.send('Password updated succesfully')

    
 }catch(err){
  res.status(400).send("ERROR:"+ err.message)
 }
})

module.exports = profileRouter;