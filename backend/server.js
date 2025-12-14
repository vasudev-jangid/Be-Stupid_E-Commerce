import express from "express";
import cors from "cors";
import "dotenv/config";

import connectDB from "./config/mongodb.js";
import connectCloudinary from "./config/cloudinary.js";
import adminRouter from "./routes/adminRoutes.js";
import userRouter from "./routes/userRoutes.js";
import productRouter from "./routes/productRoutes.js";
import orderRouter from "./routes/orderRoutes.js";
import cartRouter from "./routes/cartRoutes.js";
import couponRouter from "./routes/couponRoutes.js";
import feedbackRouter from "./routes/feedbackRoutes.js";
import statisticsRouter from "./routes/statisticsRoutes.js";

const app = express();

connectDB();
connectCloudinary();

app.use(cors());
app.use(express.json());

app.use("/api/admin", adminRouter);
app.use("/api/user", userRouter);
app.use("/api/product", productRouter);
app.use("/api/order", orderRouter);
app.use("/api/cart", cartRouter);
app.use("/api/coupon", couponRouter);
app.use("/api/feedback", feedbackRouter);
app.use("/api/statistics", statisticsRouter);

app.listen(process.env.PORT, () =>
  console.log(`Server running on port : ${process.env.PORT}`)
);
