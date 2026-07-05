const dotenv=require("dotenv");
dotenv.config();

if(!process.env.JWT_SECRET){
  throw new Error("no jwt variable")
}



const config={
  MONGO_URI:process.env.MONGO_URI,
  JWT_SECRET:process.env.JWT_SECRET
}

module.exports= config;