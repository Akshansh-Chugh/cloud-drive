import express from "express";
import fs from "fs";
import bcrypt from "bcrypt";
import jwt from "jsonwebtoken";
import path from "path";
import { fileURLToPath } from "url";

const __filename = fileURLToPath(import.meta.url);
const __dirname = path.dirname(__filename);

const DB = path.join(__dirname, "../db/users.json");

const router=express.Router();

import multer from "multer";
const upload = multer();

router.post("/register", upload.none(), async(req,res)=>{
 let users=JSON.parse(fs.readFileSync(DB));
 if(users.find(u=>u.email===req.body.email))
  return res.send("User exists");

 const hash=await bcrypt.hash(req.body.password,10);

 users.push({id:Date.now(),email:req.body.email,password:hash});
 fs.writeFileSync(DB,JSON.stringify(users,null,2));

 res.send("Registered");
});

router.post("/login", async(req,res)=>{
 let users=JSON.parse(fs.readFileSync(DB));
 const user=users.find(u=>u.email===req.body.email);
 if(!user) return res.send("No user");

 if(!await bcrypt.compare(req.body.password,user.password))
  return res.send("Wrong password");

 const token=jwt.sign({id:user.id},process.env.JWT_SECRET);
 res.json({token});
});

export default router;