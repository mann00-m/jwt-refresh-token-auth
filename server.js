const app=require("./src/app");

const connectDb=require("./src/confiq/database")
connectDb();
app.listen(process.env.PORT,()=>{
  console.log("the srever is runing on 3000 port")
})

