const mongoose = require("mongoose");
const validator = require('validator')
const jwt = require('jsonwebtoken')
 const bcrpyt = require('bcrypt')

const userSchema = new mongoose.Schema({
  firstName: {
    type: String,
    required: true,
    minlength: 4,
    maxlength: 10,
    trim: true,
  },
  lastName: {
    type: String,
    trim: true,
  },
  emailId: {
    type: String,
    required: true,
    unique: true,
    trim: true,
    lowercase: true,
     validate(value) {
      if (!(validator.isEmail(value))) {
        throw new Error("Email is not valid" + value);
      }
    },
  },
  password: {
    type: String,
    required: true,
     validate(value) {
      if (!(validator.isStrongPassword(value))) {
        throw new Error("Enter a strong password" );
      }
    },
  },
  age: {
    type: Number,
    min: 18,
  },
  gender: {
    type: String,
    lowercase: true,
    //we can both to validate options either enum or validate function
    enum:{
      values:["male","female","transgender"],
      message:`{VALUE} is not  valid gender type`
    },
    //go to patch api and check which model method is using and in that set in parameter runValidators:true it is for alredy in db users new are alredy checked by default,
    validate(value) {
      if (!["male", "female", "transgender"].includes(value)) {
        throw new Error("gender data is not valid");
      }
    },
  },
  photoURL: {
    type: String,
    default:"https://i.pinimg.com/736x/a2/32/4e/a2324e4fcb6e9f42df855bd929aa43b4.jpg",
    validate(value) {
      if (!(validator.isURL(value))) {
        throw new Error("URL is not valid" + value);
      }
    },
    
  },
  about: {
    type: String,
    default: "This is default about of user",
  },
  skills: {
    type: [],
  },
},{
    timestamps:true,
});

//best practice to attach some methods to the user schema

userSchema.methods.getJWT = async function (){
  const token = await  jwt.sign({_id:user._id},"BHARATinder$666",{expiresIn:"5h"});

  return token;
}

userSchema.methods.validatePassword = async function (passwordInputByUser){
  user = this;
  passwordHash = user.password;

 const isPasswordValid = await bcrpyt.compare(passwordInputByUser,passwordHash);

 return isPasswordValid;
  
}
module.exports = mongoose.model("User", userSchema);
    