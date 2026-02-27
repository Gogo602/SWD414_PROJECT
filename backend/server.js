import express from 'express';
import dotenv from 'dotenv';
import authRoutes from './routes/auth.js'
import { connectDB } from './config/db.js';
dotenv.config();

const PORT = process.env.PORT || 5000

const app = express();

// pass all data to the server via json
app.use(express.json());

// this part access all routes
app.use("/api/users", authRoutes)

connectDB();

app.listen(PORT, () => {
    console.log(`server started ast port ${PORT}`)
})