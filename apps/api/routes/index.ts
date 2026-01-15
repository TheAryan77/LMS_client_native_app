import { Router } from "express";
import {router as adminrouter} from "./admin"
import {router as userrotuer} from "./user"
import {router as authrouter} from "./auth"
import {router as courserouter } from "./course";
import {router as paymentrouter} from "./payment";
import {router as teacherrouter} from "./teacher"
import {router as enrollmentrouter} from "./enrollment";
import { authMiddleware } from "../middlewares/auth";
import type { AuthRequest } from "../middlewares/auth";

import {prisma}from "db"
export const router = Router();

router.use("/",authrouter);
router.use("/auth",authrouter);
router.use("/user",userrotuer);
router.use("/admin",adminrouter);
router.use("/course",courserouter);
router.use("/enrollments",enrollmentrouter);
router.use("/payment",paymentrouter);
router.use("/teacher",teacherrouter);

router.get("/courses",async(req,res)=>{
    const courses = await prisma.course.findMany({
        where: { isPublished: true }
    });
    return res.json(courses)
})

router.get("/courses/:id",async(req,res)=>{
    const { id } = req.params;
    const course = await prisma.course.findUnique({
        where: { id }
    });
    if (!course) {
        return res.status(404).json({ error: "Course not found" });
    }
    return res.json(course)
});

router.get("/courses/:id/content",authMiddleware,async(req: AuthRequest,res)=>{
    const { id } = req.params;
    const authUser = req.user;

    if(!authUser || typeof authUser.userId !== "string"){
        return res.status(401).json({ message: "Unauthorized" });
    }

    const course = await prisma.course.findUnique({
        where: { id },
        include: {
            subjects: {
                include: {
                    teacher: {
                        select: {
                            id: true,
                            name: true,
                            avatarUrl: true
                        }
                    },
                    lectures: {
                        orderBy: {
                            order: "asc"
                        }
                    },
                    quizzes: {
                        include: {
                            questions: true
                        }
                    }
                },
                orderBy: {
                    name: "asc"
                }
            }
        }
    });

    if (!course) {
        return res.status(404).json({ message: "Course not found" });
    }

    if(authUser.role === "STUDENT"){
        const enrollment = await prisma.enrollment.findUnique({
            where: {
                userId_courseId: {
                    userId: authUser.userId,
                    courseId: id
                }
            }
        });

        if(!enrollment || enrollment.status !== "SUCCESS"){
            return res.status(403).json({ message: "Enroll in this course to view content" });
        }
    }

    return res.json(course);
});


