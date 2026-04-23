import type { NextFunction, Request, Response } from "express";
import { Prisma } from "../../generated/prisma/client";

function globalErrorHandler(err: any, req: Request, res: Response, next: NextFunction) {

    let statusCode = 500;
    let errorMessage = "Internal server error";
    let errorDetails = err;

    // PrismaClientValidationError
    if (err instanceof Prisma.PrismaClientValidationError) {
        statusCode = 400;
        errorMessage = "Your provided Incorrect field type or messing field"
    }
    // PrismaClientKnownRequestError
    else if (err instanceof Prisma.PrismaClientKnownRequestError) {
        if (err.code === "P2025") {
            statusCode = 400;
            errorMessage = "post updated failed!"
        }
        else if (err.code === "P2002") {
            statusCode = 400;
            errorMessage = "Duplicate key error"
        }
        else if (err.code === "P2003") {
            statusCode = 400;
            errorMessage = "Foreign key constraint failed"
        }
    }

    // PrismaClientUnknownRequestError
    else if (err instanceof Prisma.PrismaClientUnknownRequestError) {
        statusCode = 500,
            errorMessage = "Error occurred during query execution"
    }

    // PrismaClientRustPanicError

    else if (err instanceof Prisma.PrismaClientRustPanicError) {
        statusCode = 500,
            errorMessage = "Failed to deserialize constructor options"
    }

    // PrismaClientInitializationError

    else if (err instanceof Prisma.PrismaClientInitializationError) {
        if (err.errorCode === "P1000") {
            statusCode = 401;
            errorMessage = "Authentication failed. Please check Your credential"
        }

        if (err.errorCode === "P1001") {
            statusCode = 400;
            errorMessage = "Can't reach database server"
        }
    }


    res.status(statusCode),
        res.json({
            message: errorMessage,
            details: errorDetails
        })

};

export default globalErrorHandler;
