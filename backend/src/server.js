import dotenv from "dotenv"
dotenv.config();
import express from 'express';
import notesRoutes from "./routes/notesRoutes.js";
import {connectDB} from './config/db.js';
import rateLimiter from './middleware/rateLimiter.js';
import cors from "cors";
import path from "path";


const app = express();
const PORT = process.env.PORT || 5001
const __dirname = path.resolve()

// Enable CORS
app.use(
    cors({
        origin: process.env.NODE_ENV === "production" 
            ? true
            : "http://localhost:5173",
        credentials: true
    })
); 

app.use(express.json());
app.use("/api", rateLimiter);

app.use("/api/notes" , notesRoutes);

// Health check endpoint for Docker
app.get("/api/health", (req, res) => {
    res.status(200).json({ 
        status: "healthy", 
        timestamp: new Date().toISOString(),
        uptime: process.uptime()
    });
});

// In Docker, frontend is served by separate Nginx container
// For standalone deployments (like Render), serve frontend static files
if (process.env.NODE_ENV === "production" && process.env.SERVE_FRONTEND !== "false") {
    const frontendDist = path.join(__dirname, "../frontend/dist");
    app.use(express.static(frontendDist));

    app.get("*", (req, res) => {
        res.sendFile(path.join(frontendDist, "index.html"));
    });
}



connectDB().then(()=>{
app.listen(PORT, ()=>{
    console.log(`Server is running on port : ${PORT}`);
})

})





