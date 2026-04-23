import type { NextFunction, Request, Response } from "express";
import { postServices } from "./post.service";
import type { postStatus } from "../../../generated/prisma/enums";
import paginationSortHelper from "../../helpers/paginationSortingHelper";
import { Result } from "pg";
import { userRole } from "../../middleware/auth";
// import { string } from "better-auth/*";


const createPost = async (req: Request, res: Response, next: NextFunction) => {
    try {
        const user = req.user;
        if (!user) {
            return res.status(201).json({
                message: "unauthorized",
            })
        }
        const result = await postServices.createPost(req.body, user.id as string);
        res.status(201).json({
            message: "post created successfully",
            data: result
        })
    } catch (err) {
        next(err)
    }
};

const getAllPost = async (req: Request, res: Response) => {
    try {

        //! search option
        const { search } = req.query;
        const searchString = typeof search === 'string' ? search : undefined;
        const tags = req.query.tags ? (req.query.tags as string).split(",") : [];
        const isFeatured = req.query.isFeatured ?
            req.query.isFeatured === "true" ? true
                : req.query.isFeatured === "false" ? false
                    : undefined
            : undefined;
        const status = req.query.status as postStatus | undefined;

        const authorId = req.query.authorId as string | undefined;

        //! pagination option
        // const option = paginationSortHelper(req.query)
        // console.log(option)
        const { page, limit, skip, sortBy, sortOrder } = paginationSortHelper(req.query);


        const result = await postServices.getAllPost({ search: searchString, tags, isFeatured, status, authorId, page, limit, skip, sortBy, sortOrder });
        res.status(201).json({
            message: "Retrieved all post",
            data: result
        })
    } catch (err: any) {
        res.status(400).json({
            message: err.message
        })
    }
};

const getPostById = async (req: Request, res: Response) => {
    try {
        const { postId } = req.params;
        // console.log({ postId });
        if (!postId) {
            throw new Error("Post Id is required")
        }

        const result = await postServices.getPostById(postId);
        res.status(200).json(result)
    } catch (err: any) {
        res.status(400).json({
            message: err.message
        })
    };
};

const getMyPost = async (req: Request, res: Response) => {
    try {
        const user = req.user;
        // console.log(user)
        if (!user) {
            throw new Error("You are unauthorized")
        }
        const result = await postServices.getMyPost(user.id);
        res.status(200).json(result);
    } catch (err: any) {
        res.status(400).json({
            error: "Post fetched failed",
            message: err.message
        })
    }
};

const updatePost = async (req: Request, res: Response, next: NextFunction) => {
    try {
        const user = req.user;
        if (!user) {
            throw new Error("You are unauthorized")
        }
        const { postId } = req.params;
        const isAdmin = user.role === userRole.ADMIN;
        // console.log(user)
        const result = await postServices.updatePost(postId as string, req.body, user.id as string, isAdmin);
        res.status(200).json(result);
    }
    catch (err) {
        next(err)
    }
};


const deletePost = async (req: Request, res: Response) => {
    try {
        const user = req.user;
        // console.log(user)
        if (!user) {
            throw new Error("Your are not authorized")
        }
        const { postId } = req.params;
        const isAdmin = user.role === userRole.ADMIN
        const result = await postServices.deletePost(postId as string, user.id as string, isAdmin);
        res.status(200).json(result)
    }
    catch (err) {
        const errorMessage = (err instanceof Error) ? err.message : "Post deleted failed"
        res.status(400).json({
            error: errorMessage,
            details: err
        })
    }
};

const getStats = async (req: Request, res: Response) => {
    try {
        const result = await postServices.getStats();
        res.status(200).json(result);
    }
    catch (err) {
        const errorMessage = (err instanceof Error) ? err.message : "get stats fetched failed "
        res.status(400).json({
            error: errorMessage,
            details: err
        })

    }
};

export const postControllers = {
    createPost,
    getAllPost,
    getPostById,
    getMyPost,
    updatePost,
    deletePost,
    getStats
};