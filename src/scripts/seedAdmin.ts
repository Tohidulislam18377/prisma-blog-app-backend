import { error } from "node:console";
import { prisma } from "../lib/prisma";
import { userRole } from "../middleware/auth";

const seedAdmin = async () => {
    try {
        const adminData = {
            name: "admin1 sha",
            email: "admin1sha@gmail.com",
            role: userRole.ADMIN,
            password: "password123456"
        }
        // check user exist on db or not
        const existingUser = await prisma.user.findUnique({
            where: {
                email: adminData.email
            }
        });

        if (existingUser) {
            throw new Error("User already exists")
        };

        const singUpAdmin = await fetch("http://localhost:5000/api/auth/sign-up/email", {
            method: "POST",
            headers: {
                "Content-Type": "application/json"
            },
            body: JSON.stringify(adminData)
        });

        if (singUpAdmin.ok) {
            await prisma.user.update({
                where: {
                    email: adminData.email
                },
                data: {
                    emailVerified: true
                }
            })
        }


    } catch (err) {
        console.error(err)
    }
};


seedAdmin()