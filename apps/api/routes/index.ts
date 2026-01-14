import { Router } from "express";
import {router as adminrouter} from "./admin"
import {router as userrotuer} from "./user"
import {router as authrouter} from "./auth"
import {router as courserouter } from "./course";
import {router as enrollmentrouter} from "./enrollment";
import {prisma} from "db"
export const router = Router();

router.use("/auth",authrouter);
router.use("/user",userrotuer);
router.use("/admin",adminrouter);
router.use("/course",courserouter);
router.use("/enrollments",enrollmentrouter);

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
    res.send("Hello from API!");
});


