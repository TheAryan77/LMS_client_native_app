import { Router } from "express";
import {prisma} from "db"
import { authMiddleware } from "../middlewares/auth";
import type { AuthRequest } from "../middlewares/auth";
export const router = Router();

router.get("/",async (req,res)=>{
    const courses = await prisma.course.findMany();
    if(!courses){
        return res.status(400).json({
            message:"No courses found"
        })
    }
    return res.status(200).json({
        courses
    })
})

router.get("/:id",(req,res)=>{
    const courseId = req.params.id;
    if(!courseId){
        return res.status(400).json({
            message:"Invalid course id"
        })
    }
    const course = prisma.course.findUnique({
        where: {
            id: courseId
        }
    })
    if(!course){
        return res.status(400).json({
            message:"No course found"
        })
    }
    return res.status(200).json({
        course
    })
})

router.get("/:id/subjects",async(req,res)=>{
   const courseId  = req.params.id;

  if (!courseId) { 
    return res.status(400).json({
      message: "Invalid course id"
    });
  }

  const course = await prisma.course.findUnique({
    where: { id: courseId },
    select: {
      id: true,
      title: true,
      subjects: {
        select: {
          id: true,
          name: true
        }
      }
    }
  });

  if (!course) {
    return res.status(404).json({
      message: "Course not found"
    });
  }

  return res.status(200).json(course);
})

router.post("/:courseId/enroll",authMiddleware,async(req: AuthRequest,res)=>{  
  const { courseId }  = req.params;
  if(typeof courseId !== "string"){
    return res.status(400).json({
      message:"Invalid course id"
    })
  }

  const authUser = req.user;
  if(!authUser || typeof authUser.userId !== "string"){
    return res.status(401).json({
      message:"Unauthorized"
    })
  }

    const userId = authUser.userId;

    const enrollment = await prisma.enrollment.findUnique({
      where: {
        userId_courseId: {
          userId,
          courseId
        }
      }
    });

    if (!enrollment || enrollment.status !== "SUCCESS") {
      return res.status(403).json({
        message: "Payment required"
      });
    }

    return res.status(200).json({
      message: "Enrolled successfully"
    });
})