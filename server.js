import express from "express";
import dotenv from "dotenv";
import authRoutes from "./routes/auth.routes.js";
import fileRoutes from "./routes/file.routes.js";

dotenv.config();
const app=express();

app.use(express.json());
app.use(express.static("public"));

app.use("/auth",authRoutes);
app.use("/api",fileRoutes);

app.listen(process.env.PORT,()=>console.log("Server running"));