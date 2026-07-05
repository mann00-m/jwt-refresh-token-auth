const mongoose=require("mongoose");
const { type } = require("os");

const userSchema=new mongoose.Schema({
  username:{
    type:String,
    required:[true,"username is require"],
    unique:[true,"username should be unique"]
  },

  email:{
    type:String,
    required:[true,"email is requires"],
    unique:[true,"the email already exist"]
  },
  password:{
    type:String,
    required:[true,"password is require"]
  }
})


const userModel=mongoose.model("users",userSchema);

module.exports=userModel;


