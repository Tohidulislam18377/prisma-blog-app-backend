import { Router } from "express";
import { postControllers } from "./post.controller";
import auth, { userRole } from "../../middleware/auth";




const route = Router();

route.post("/", auth(userRole.USER, userRole.ADMIN), postControllers.createPost);

route.get("/", postControllers.getAllPost);

route.get("/stats", auth(userRole.ADMIN), postControllers.getStats);

route.get("/my-posts", auth(userRole.USER, userRole.ADMIN), postControllers.getMyPost);

route.get("/:postId", postControllers.getPostById);

route.patch("/:postId", auth(userRole.USER, userRole.ADMIN), postControllers.updatePost);

route.delete("/:postId", auth(userRole.USER, userRole.ADMIN), postControllers.deletePost)

export const postRoute = route;