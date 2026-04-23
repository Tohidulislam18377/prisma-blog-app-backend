import type { commentStatus } from "../../../generated/prisma/enums";
import { prisma } from "../../lib/prisma";

type DataAll = {
    content: string;
    authorId: string;
    postId: string;
    parentId?: string
};

const createComment = async (payload: DataAll) => {
    await prisma.post.findUniqueOrThrow({
        where: {
            id: payload.postId
        }
    });
    if (payload.parentId) {
        await prisma.comment.findUniqueOrThrow({
            where: {
                id: payload.parentId
            }
        })
    }
    const result = await prisma.comment.create({
        data: payload
    });
    return result
};

const getCommentById = async (id: string) => {
    const result = await prisma.comment.findUnique({
        where: {
            id
        },
        include: {
            post: {
                select: {
                    id: true,
                    title: true,
                    views: true
                }
            }
        }
    });
    return result;
};

const getCommentByAuthor = async (authorId: string) => {
    const result = await prisma.comment.findMany({
        where: {
            authorId
        },
        orderBy: { createdAt: "desc" },
        include: {
            post: {
                select: {
                    id: true,
                    title: true
                }
            }
        }
    })
    return result;
};

const deleteComment = async (commentId: string, authorId: string) => {
    const commentData = await prisma.comment.findFirst({
        where: {
            id: commentId,
            authorId
        },
        select: {
            id: true
        }
    });
    if (!commentData) {
        throw new Error("Your provided input is invalid")
    };

    const result = await prisma.comment.delete({
        where: {
            id: commentData.id
        }
    });
    return result;
};

// authorId, commentId, updateData

const updateComment = async (commentId: string, data: { content?: string, status?: commentStatus }, authorId: string) => {
    const commentData = await prisma.comment.findFirst({
        where: {
            id: commentId,
            authorId
        },
        select: {
            id: true
        }
    });
    if (!commentData) {
        throw new Error("Your provided input is invalid")
    };
    const result = await prisma.comment.update({
        where: {
            id: commentId,
            authorId
        },
        data
    });
    return result;
};

const moderateComment = async (id: string, data: { status: commentStatus }) => {
    const commentData = await prisma.comment.findUniqueOrThrow({
        where: {
            id
        },
        select: {
            id: true,
            status: true
        }
    });

    if (commentData.status === data.status) {
        throw new Error(`Your provided status ${data.status} is already exist`)
    }

    const result = await prisma.comment.update({
        where: {
            id
        },
        data
    });

    return result
};

export const commentService = {
    createComment,
    getCommentById,
    getCommentByAuthor,
    deleteComment,
    updateComment,
    moderateComment
};