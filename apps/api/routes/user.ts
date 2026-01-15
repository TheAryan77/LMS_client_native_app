import Router from "express"
import { authMiddleware } from "../middlewares/auth";
import {studentProfileSchema, TeacherProfileSchema, UserProfileUpdateSchema} from "../types/types"
import {prisma} from "db"
export const router = Router();

const buildUserResponse = async (userId: string) => {
    const user = await prisma.user.findUnique({
        where: { id: userId },
        select: {
            id: true,
            name: true,
            email: true,
            role: true,
            avatarUrl: true,
            createdAt: true
        }
    });

    if(!user){
        return null;
    }

    if(user.role === "STUDENT"){
        const studentProfile = await prisma.studentProfile.findUnique({
            where: { userId }
        });
        return {
            ...user,
            studentProfile,
            teacherProfile: null
        }
    }

    if(user.role === "TEACHER"){
        const teacherProfile = await prisma.teacherProfile.findUnique({
            where: { userId }
        });
        return {
            ...user,
            teacherProfile,
            studentProfile: null
        }
    }

    return {
        ...user,
        studentProfile: null,
        teacherProfile: null
    }
}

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

    const profile = await prisma.studentProfile.upsert({
        where: {
            userId: user.id
        },
        update: {
            school: parsedData.data.school,
            class: parsedData.data.class,
            board: parsedData.data.board ?? null
        },
        create: {
            userId: user.id,
            school: parsedData.data.school,
            class: parsedData.data.class,
            board: parsedData.data.board ?? null
        }
    })

    return res.status(200).json({
        message: "Profile saved successfully",
        studentProfile: profile
    })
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

    const profile = await prisma.teacherProfile.upsert({
        where: {
            userId: user.id
        },
        update: {
            experience: parsedData.data.experience ?? null,
            bio: parsedData.data.bio ?? null
        },
        create: {
            userId: user.id,
            experience: parsedData.data.experience ?? null,
            bio: parsedData.data.bio ?? null
        }
    })

    return res.status(200).json({
        message: "Profile saved successfully",
        teacherProfile: profile
    })
    
})


router.put("/me",authMiddleware,async(req,res)=>{
    const parsedData = UserProfileUpdateSchema.safeParse(req.body);

    if(!parsedData.success){
        return res.status(400).json({
            message: "Invalid data"
        })
    }

    if(typeof parsedData.data.name === "undefined" && typeof parsedData.data.avatarUrl === "undefined"){
        return res.status(400).json({
            message: "Nothing to update"
        })
    }

    const updateData: Record<string, string | null> = {};
    if(typeof parsedData.data.name !== "undefined"){
        updateData.name = parsedData.data.name;
    }
    if(typeof parsedData.data.avatarUrl !== "undefined"){
        updateData.avatarUrl = parsedData.data.avatarUrl === "" ? null : parsedData.data.avatarUrl;
    }

    const updatedUser = await prisma.user.update({
        where: {
            id: req.user!.userId
        },
        data: updateData
    });

    const payload = await buildUserResponse(updatedUser.id);

    return res.status(200).json(payload);
})


router.get("/me",authMiddleware,async(req,res)=>{
    const payload = await buildUserResponse(req.user!.userId);

    if(!payload){
        return res.status(404).json({
            error: "User not found"
        })
    }

    return res.status(200).json(payload)
})

router.get("/me/courses",authMiddleware,async(req,res)=>{
    const userId = req.user!.userId;    

    const courses = await prisma.enrollment.findMany({
        where: {
            userId,
            status: "SUCCESS"
        }
        ,include: {
        course: true
      }
    })
    if(!courses.length){
        return res.status(404).json({
            message:"No courses found"
        })
    }
    return res.status(200).json({
        courses
    })
})
router.get("/subjects/:subjectId/lectures",authMiddleware,async (req,res)=>{
    const subjectId = req.params.subjectId as string;
    if(!subjectId){
        return res.status(400).json({
            message: "Subject id not found"
        })
    }
    const subject = await prisma.subject.findUnique({
        where: {
            id: subjectId
        },
        include:{
            lectures: true
        }
    })
    if(!subject){
        return res.status(404).json({
            message: "Subject not found"
        })
    }
    return res.status(200).json({
        lectures: subject.lectures
    })
})