import { Router } from "express";
import {prisma} from "db"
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