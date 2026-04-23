// import { date } from "better-auth/*";
import { commentStatus, postStatus, type Post } from "../../../generated/prisma/client"
import type { PostWhereInput } from "../../../generated/prisma/models";
import { prisma } from "../../lib/prisma"

// await prisma.post.create
const createPost = async (data: Omit<Post, 'id' | 'createdAt' | 'updatedAt' | 'authorId'>, userId: string) => {
    const result = await prisma.post.create({
        data: {
            ...data,
            authorId: userId
        }

    });
    return result;
};

const getAllPost = async ({ search, tags, isFeatured, status, authorId, page, limit, skip, sortBy, sortOrder }: {
    search: string | undefined,
    tags: string[] | [],
    isFeatured: boolean | undefined,
    status: postStatus | undefined,
    authorId: string | undefined,
    page: number,
    limit: number,
    skip: number,
    sortBy: string,
    sortOrder: string
}) => {
    const andCondition: PostWhereInput[] = [];
    if (search) {
        andCondition.push({
            OR: [
                {
                    title: {
                        contains: search,
                        mode: 'insensitive'
                    }
                },
                {
                    content: {
                        contains: search,
                        mode: 'insensitive'
                    }
                },
                {
                    tags: {
                        has: search
                    }
                }
            ]
        })
    };
    if (tags.length > 0) {
        andCondition.push({
            tags: {
                hasEvery: tags as string[]
            }
        })
    };

    if (typeof isFeatured === 'boolean') {
        andCondition.push({
            isFeatured
        })
    };

    if (status) {
        andCondition.push({
            status
        })
    };

    if (authorId) {
        andCondition.push({
            authorId
        })
    }

    const result = await prisma.post.findMany({
        take: limit,
        skip,
        where: {
            AND: andCondition
        },
        orderBy: {
            [sortBy]: sortOrder
        },
        include: {
            _count: {
                select: { comments: true }
            }
        }
    });
    const total = await prisma.post.count({
        where: {
            AND: andCondition
        }
    });
    return {
        data: result,
        pagination: {
            total,
            page,
            limit,
            totalPage: Math.ceil(total / limit)
        }
    };
};

const getPostById = async (postId: string) => {
    const result = await prisma.$transaction(async (tx) => {
        await tx.post.update({
            where: {
                id: postId
            },
            data: {
                views: {
                    increment: 1
                }
            }
        })

        const postData = await tx.post.findUnique({
            where: {
                id: postId
            },
            include: {
                comments: {
                    where: {
                        parentId: null,
                        status: commentStatus.APPROVED
                    },
                    orderBy: { createdAt: "desc" },
                    include: {
                        replies: {
                            where: {
                                status: commentStatus.APPROVED
                            },
                            orderBy: { createdAt: "asc" },
                            include: {
                                replies: {
                                    where: {
                                        status: commentStatus.APPROVED
                                    },
                                    orderBy: { createdAt: 'asc' },
                                }
                            }
                        }
                    }
                },
                _count: {
                    select: { comments: true }
                }
            }
        });
        return postData
    });

    return result
};

const getMyPost = async (authorId: string) => {
    await prisma.user.findUniqueOrThrow({
        where: {
            id: authorId,
            status: "ACTIVE"
        },
        select: {
            id: true
        }
    });

    const result = await prisma.post.findMany({
        where: {
            authorId
        },
        orderBy: {
            "createdAt": "desc"
        },
        include: {
            _count: {
                select: {
                    comments: true
                }
            }
        }
    });

    // const total = await prisma.post.aggregate({
    //     _count: {
    //         id: true
    //     },
    //     where: {
    //         authorId
    //     }
    // })

    // return {
    //     date: result,
    //     total
    // };

    return result
};


/**  user sudu nijer post update korte p[arbe ar isFeatured update korte parbe na 
    admin - sbkichu update parbe
**/

const updatePost = async (postId: string, data: Partial<Post>, authorId: string, isAdmin: boolean) => {
    const postData = await prisma.post.findUniqueOrThrow({
        where: {
            id: postId
        },
        select: {
            id: true,
            authorId: true
        }
    });

    if (!isAdmin && (postData.authorId !== authorId)) {
        throw new Error("you are not owner / or create of the post!")
    };

    if (!isAdmin) {
        delete data.isFeatured
    };

    const result = await prisma.post.update({
        where: {
            id: postData.id
        },
        data
    });

    return result;
};

/**  user sudu nijer post delete korte p[arbe  
    admin - sbkichu delete korte parbe
**/
const deletePost = async (postId: string, authorId: string, isAdmin: boolean) => {
    const postData = await prisma.post.findUniqueOrThrow({
        where: {
            id: postId
        },
        select: {
            id: true,
            authorId: true
        }
    })
    if (!isAdmin && (postData.authorId !== authorId)) {
        throw new Error("you are not owner / or create of the post!")
    };

    const result = await prisma.post.delete({
        where: {
            id: postData.id
        }
    });

    return result;
};

const getStats = async () => {
    return prisma.$transaction(async (tx) => {
        const [totalPosts, publishedPost, archivedPost, draftPost, totalComment, totalApprovedComment, rejectComments, totalUsers, adminCount, userCount, totalViews] =
            await Promise.all([await tx.post.count(),
            await tx.post.count({
                where: { status: postStatus.PUBLISHED }
            }),
            await tx.post.count({
                where: { status: postStatus.ARCHIVED }
            }),
            await tx.post.count({
                where: { status: postStatus.DRAFT }
            }),
            await tx.comment.count(),
            await tx.comment.count({
                where: {
                    status: commentStatus.APPROVED
                }
            }),
            await tx.comment.count({
                where: {
                    status: commentStatus.REJECT
                }
            }),
            await tx.user.count(),
            await tx.user.count({ where: { role: "ADMIN" } }),
            await tx.user.count({ where: { role: "USER" } }),
            await tx.post.aggregate({ _sum: { views: true } })

            ]);

        return {
            totalPosts,
            publishedPost,
            archivedPost,
            draftPost,
            totalComment,
            totalApprovedComment,
            rejectComments,
            totalUsers,
            adminCount,
            userCount,
            totalViews: totalViews._sum.views
        }
    })
};

export const postServices = {
    createPost,
    getAllPost,
    getPostById,
    getMyPost,
    updatePost,
    deletePost,
    getStats
};