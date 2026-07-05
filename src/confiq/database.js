const mongoose=require("mongoose");
const config=require("./confiq")
async function connectDb() {
  await mongoose.connect(config.MONGO_URI)
  console.log("database connected successfully");
}

module.exports=connectDb;