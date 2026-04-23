import type { Request, Response } from "express";
import { commentService } from "./comment.service";
import type { error } from "node:console";



const createComment = async (req: Request, res: Response) => {
    try {
        const user = req.user;
        req.body.authorId = user?.id;
        const result = await commentService.createComment(req.body);
        res.status(201).json(result);
    }
    catch (err: any) {
        res.status(400).json({
            message: "comment created failed",
            details: err
        })
    }
};

const getCommentById = async (req: Request, res: Response) => {
    try {
        const { commentId } = req.params;
        const result = await commentService.getCommentById(commentId as string);
        res.status(200).json(result)
    } catch (err: any) {
        res.status(400).json({
            message: "Comment fetch failed",
            details: err
        })
    }
};

const getCommentByAuthor = async (req: Request, res: Response) => {
    try {
        const { authorId } = req.params;
        const result = await commentService.getCommentByAuthor(authorId as string);
        res.status(200).json(result)
    } catch (err) {
        res.status(400).json({
            message: "author id fetched failed",
            details: err
        })
    };
};

const deleteComment = async (req: Request, res: Response) => {
    try {
        const user = req.user
        const { commentId } = req.params;
        const result = await commentService.deleteComment(commentId as string, user?.id as string);
        res.status(200).json(result);
    } catch (err) {
        res.status(400).json({
            message: "delete id failed",
            details: err
        })
    }
};

const updateComment = async (req: Request, res: Response) => {
    try {
        const user = req.user;
        const { commentId } = req.params;
        const result = await commentService.updateComment(commentId as string, req.body, user?.id as string);
        res.status(200).json(result);
    } catch (err) {
        res.status(400).json({
            message: "comment updated failed",
            details: err
        })
    }
};

const moderateComment = async (req: Request, res: Response) => {
    try {
        const { commentId } = req.params;
        const result = await commentService.moderateComment(commentId as string, req.body);
        res.status(200).json(result);
    } catch (err) {
        const errorMessage = (err instanceof Error) ? err.message : "comment update failed!"
        res.status(400).json({
            error: errorMessage,
            details: err
        })
    }
};


export const commentController = {
    createComment,
    getCommentById,
    getCommentByAuthor,
    deleteComment,
    updateComment,
    moderateComment
};
