import express, { type Application } from "express";
import cors from "cors";
import { toNodeHandler } from "better-auth/node";
import { postRoute } from "./modules/post/post.routes";
import { auth } from "./lib/auth";
import { commentRouter } from "./modules/comment/comment.routes";
import globalErrorHandler from "./middleware/globalErrorHandler";
import { notFound } from "./middleware/notFound";
const app: Application = express();
app.set("trust proxy", 1)


// middleware
app.use(express.json())
app.use(
    cors({
        origin: process.env.FRONTEND_URL,
        // origin: true, // Allow all origins for development/testing
        credentials: true,
        // methods: ["GET", "POST", "PUT", "DELETE", "PATCH", "OPTIONS"],
        // allowedHeaders: ["Content-Type", "Authorization", "Cookie"],
    }),
);

app.all("/api/auth/*splat", toNodeHandler(auth));

app.use("/posts", postRoute);
app.use("/comments", commentRouter);
app.get("/", (req, res) => {
    res.send("Hello World")
});

app.use(notFound)
app.use(globalErrorHandler)



export default app;