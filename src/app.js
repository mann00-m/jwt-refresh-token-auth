const express=require("express");
const morgan=require("morgan");
const app=express();
const cookieparser=require("cookie-parser")

const authRouter=require("../src/routes/auth.routes");
const cookieParser = require("cookie-parser");
app.use(cookieParser());
app.use(morgan("dev"))
app.use(express.json());


app.use("/api/auth",authRouter);
module.exports=app;