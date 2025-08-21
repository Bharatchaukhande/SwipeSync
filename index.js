 const express = require('express')
 const {connectDB} = require('./config/database')
 const app =  express()


 const authRouter = require("./routes/authRouter")
 const profileRouter = require("./routes/profile")
 const requestRouter = require("./routes/request")
 const userRouter = require('./routes/userRoute')

 const cookieParser = require('cookie-parser')
 const cors = require('cors')


 app.use(cors({
  origin:"http://localhost:5173",
  credentials:true
 }))


 app.use(express.json())
 //cookieParser to read cookies on all api without this we cant read 
 app.use(cookieParser())

 app.use("/",authRouter)
  app.use("/",profileRouter)
  app.use("/",requestRouter)
  app.use('/',userRouter)


   

 
 // why we doing this is to first we have to call the DB then listen to server because if anyone hit api first and db
 //  is not loaded if will crash our app
  connectDB()
  .then(()=>{
  console.log('connection established succesfully')
  app.listen(3000,()=>{
    console.log('server is listening on port 3000')
 })
  })
  .catch((err)=>{
   console.log('connection to database failed')
  })

  
 