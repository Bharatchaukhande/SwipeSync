//  const  adminAuth = (req,res,next)=>{
//     const token = 'xyz'
//   const isAdminAuthorised = token === 'xyz'
//   if(!isAdminAuthorised){
//     res.status(401).send('Unauthorized request')
//   }
//   else{
//     next()
//   }
//  }
//  module.exports= {adminAuth}


const jwt = require('jsonwebtoken')
const User = require('../models/user')


const userAuth = async (req,res,next)=>{
  try{
  const {token} = req.cookies
  if(!token){
    return res.status(401).send('Please Login')
  }
 const decodedmsg = await jwt.verify(token,"BHARATinder$666")
  const {_id} = decodedmsg

  const user = await User.findById(_id)
  if(!user){
    throw new Error('User not found')
  }

  req.user = user
  next()
}catch(err){
   res.status(400).send('ERROR :' + err.message)
}
}


module.exports ={
   userAuth,
}