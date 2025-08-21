const express = require('express')
const requestRouter = express.Router()
const {userAuth} = require('../middlewares/auth')
const ConnectionRequest = require('../models/connectionrequest')
const User = require('../models/user')

requestRouter.post('/request/send/:status/:toUserId',userAuth,async (req,res)=>{
    try{
    const fromUserId = req.user._id
    const toUserId = req.params.toUserId
    const status = req.params.status

    const AllowedStatus  = ["interested","ignored"]

    if(!AllowedStatus.includes(status)){
        return res.status(400).json({message:"Invalid status type :"+ status})
    }

    // IF there is an existing Coonection Request

    const existingConnectionRequest = await ConnectionRequest.findOne({
        $or:[
            {fromUserId,toUserId},
            {fromUserId:toUserId,toUserId:fromUserId}
        ]
    }) 
    if(existingConnectionRequest){
        return res.status(400).json({message:"Connection request already exists"})
    }
     
    //Checking the toUserId is valid or not does it exists in our db or not
    const toUser = await User.findById(toUserId)
    console.log(toUser)
    if(!toUser){
        return res.status(400).json({
            message:"User not Found"
        })
    }


    //TO CHECK IF YOU SENDING CONNECTION REQUEST TO YOURSELF
    //To understand why we didnt used === here is bcz {} === {} is false and here it is objectid so it will always gives false
    //This equals to can compare mongodb objectid
    
    //IT CAN ALSO BE DONE USING PRE FUNCTION IN MODEL

    // if(fromUserId.equals(toUserId)){
    //     return res.status(400).json({
    //         message:"Cannot send coonection request to yourself"
    //     })
    // }

    const connectionRequest = new  ConnectionRequest({
        fromUserId,
        toUserId,
        status
    })
    
    // the PRE function in model works before this save()
    const data = await connectionRequest.save()
    
    res.json({
        message: "from "+req.user.firstName+ "  request type:"+status+ " to "+toUser.firstName  ,
        data,
    })

    
   }catch(err){
    res.status(400).send('ERROR :' + err.message)
   }
   
   })

requestRouter.post('/request/review/:status/:requestId',userAuth,async (req,res)=>{

    try{
        const loggedInUser = req.user;
        const {status,requestId} = req.params;

        const allowedStatus = ["accepted","rejected"];

        if(!allowedStatus.includes(status)){
            return res.status(400).json({message:"status is not allowed"})
        }

        const connectionRequest = await ConnectionRequest.findOne({
        fromUserId: requestId,
        toUserId:loggedInUser._id,
        status:"interested"
        })
        if(!connectionRequest){
            return res.status(404).json({message:"Connection request not found"})
        }
        connectionRequest.status = status

        const data = await connectionRequest.save()
        res.json({
            message:"connection request "+status ,data
        })
    }catch(err){
        res.status(400).json({
            message:"Connection request not found"
        })
    }

})

module.exports = requestRouter;