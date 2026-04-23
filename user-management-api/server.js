import express from "express";
import dotenv from "dotenv";
import userRoutes from "./routes/userRoutes.js";
import cors from "cors";
import connectdb from "./config/db.js";

dotenv.config();

const app = express();
app.use(express.json());
app.use(cors());

app.get("/", (req, res) => {
    res.send("User Management API is running...");
});

app.use("/api/users", userRoutes);

let server;
if (process.env.NODE_ENV !== "test") {
    connectdb();
    const PORT = process.env.PORT || 5000;
    server = app.listen(PORT, () =>
        console.log(`Server running on port ${PORT}`)
    );
}

export { app, server };