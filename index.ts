import express, { Express, Request, Response } from "express";
import dotenv from "dotenv";
import userRoutes from "./routes/userRoutes";
import authRoutes from "./routes/authRoutes";
import protectedRoutes from "./routes/protectedRoutes";
import listingRoutes from "./routes/listingRoutes";
import categoryRoutes from "./routes/categoryRoutes";
import productRoutes from "./routes/productRoutes";
import cartRoutes from "./routes/cartRoutes";
import reviewRoutes from "./routes/reviewRoutes";
import orderRoutes from "./routes/orderRoutes";
import imageRoutes from './routes/imageRoutes';
import notificationRoutes from './routes/notificationRoutes';
import contactRoutes from './routes/contactRoutes';
import cookieParser from "cookie-parser";

dotenv.config();

const app: Express = express();
app.use(cookieParser());
const port = process.env.PORT;
const cors = require("cors");
app.use(
  cors({
    origin: process.env.CLIENT_URL,
    credentials: true,
  })
);

app.use(express.json()); // parse JSON body

// Routes
app.use("/api/users", userRoutes);
app.use("/api/auth", authRoutes);
app.use("/api", protectedRoutes);
app.use("/api/listing", listingRoutes);
app.use("/api/categories", categoryRoutes);
app.use('/uploads', express.static('uploads'));

app.use('/api/products', productRoutes);
app.use('/api/cart', cartRoutes);
app.use("/api/reviews", reviewRoutes);
app.use("/api/orders", orderRoutes);
app.use('/api/images', imageRoutes);
app.use('/api/notifications', notificationRoutes);
app.use('/api/contact', contactRoutes);

app.get("/", (req: Request, res: Response) => {
  res.send("Typescript + Express");
});

app.listen(port, () => {
  console.log(`Example app listening on port ${port}`);
  console.log(`Server is running at http://localhost:${port}/api`);
});
