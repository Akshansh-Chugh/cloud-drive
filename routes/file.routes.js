import express from "express";
import multer from "multer";
import fs from "fs";
import { PutObjectCommand, ListObjectsV2Command, GetObjectCommand } from "@aws-sdk/client-s3";
import { s3 } from "../config/s3.js";
import auth from "../middleware/auth.js";

const router=express.Router();
const upload=multer({dest:"tmp/"});

/* UPLOAD */
router.post("/upload",auth,upload.single("file"),async(req,res)=>{
 const file=req.file;
 const version=file.originalname;

 const params={
  Key:version,
  Body:fs.readFileSync(file.path)
 };

 await s3.send(new PutObjectCommand({
  Bucket:process.env.S3_BUCKET_PRIMARY,
  ...params
 }));

 await s3.send(new PutObjectCommand({
  Bucket:process.env.S3_BUCKET_BACKUP,
  ...params
 }));

 fs.unlinkSync(file.path);

 res.send("Uploaded with replication");
});

/* LIST FILES */
router.get("/files",auth,async(req,res)=>{
 const data=await s3.send(new ListObjectsV2Command({
  Bucket:process.env.S3_BUCKET_PRIMARY
 }));
 res.json(data.Contents);
});

/* DOWNLOAD */
router.get("/download/:key",auth,async(req,res)=>{
 const data=await s3.send(new GetObjectCommand({
  Bucket:process.env.S3_BUCKET_PRIMARY,
  Key:req.params.key
 }));
 data.Body.pipe(res);
});

export default router;