import Router from "express"
import { authMiddleware } from "../middlewares/auth";
import {studentProfileSchema, TeacherProfileSchema} from "../types/types"
import {prisma} from "db"
export const router = Router();

router.post("/me/student-profile",authMiddleware,async(req,res)=>{
        
    const parsedData = studentProfileSchema.safeParse(req.body);

    if(!parsedData.success){
        return res.status(400).json({
            error: "Invalid data"
        })
    }
    const userId = req.user!.userId;


    const user = await prisma.user.findUnique({
        where: {
            id: userId
        }
    })

    if(!user){
        return res.status(404).json({
            error: "User not found"
        })
    }

    const success = await prisma.studentProfile.create({
        data: {
            userId: user.id,
            school: parsedData.data.school,
            class: parsedData.data.class,
            board: parsedData.data.board
        }
    })

    if(success){
        return res.status(200).json({
            message: "Profile created successfully"
        })
    }
})      

router.post("/me/teacher-profile",authMiddleware,async(req,res)=>{
    const parsedData = TeacherProfileSchema.safeParse(req.body);

    if(!parsedData.success){
        return res.status(400).json({
            error: "Invalid data"
        })
    }
    const userId = req.user!.userId;


    const user = await prisma.user.findUnique({
        where: {
            id: userId
        }
    })

    if(!user){
        return res.status(404).json({
            error: "User not found"
        })
    }

    const success = await prisma.teacherProfile.create({
        data: {
            userId: user.id,
            experience: parsedData.data.experience,
            bio: parsedData.data.bio
        }
    })

    if(!success){
        return res.status(400).json({
            message: "Profile Cannot be created"
        })
    }
    return res.status(200).json({
        message: "Profile created successfully"
    })
    
})


router.get("/me",authMiddleware,async(req,res)=>{
    const userId = req.user!.userId;
    const user = await prisma.user.findUnique({
        where: {
            id: userId
        }
    })
    if(!user){
        return res.status(404).json({
            error: "User not found"
        })
    }
    if(user.role == "STUDENT"){
        const studentProfile = await prisma.studentProfile.findUnique({
            where: {
                userId: user.id
            }
        })
        if(!studentProfile){
            return res.status(404).json({
                error: "Student profile not found"
            })
        }
        return res.status(200).json({
            ...user,
            studentProfile
        })
    }
    else if(user.role=="TEACHER"){
        const teacherProfile = await prisma.teacherProfile.findUnique({
            where: {
                userId: user.id
            }
        })
        if(!teacherProfile){
            return res.status(404).json({
                error: "Teacher profile not found"
            })
        }
        return res.status(200).json({
            ...user,
            teacherProfile
        })
    }
    return res.status(200).json(user)
})