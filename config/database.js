 require('dotenv').config();
 

const mongoose = require('mongoose')

const uri = process.env.MONGO_URI

//it returns a promise
const connectDB = async () => {
    await mongoose.connect(uri)
}

//IT CAN ALSO BE DONE LIKE THIS BUTG FIRST WE HAVE TO CONNECT TO DATABASE THEN LIOSTEN HITTING TO TE API
// connectDB().then(()=>{
//     console.log('database connection established')
// }).catch((err)=>{
//     console.log('databse cannot be connected')
// })

module.exports = {connectDB}