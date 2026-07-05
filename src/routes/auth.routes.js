const Router=require("express");
const authRouter=Router();
const authcontroller=require("../controller/auth.controller")


authRouter.post("/register",authcontroller.register)

authRouter.get("/get-me",authcontroller.getme)

authRouter.get("/refresh",authcontroller.refresh)

module.exports=authRouter;