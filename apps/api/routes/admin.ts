import {Router} from "express";
import {prisma} from "db"
import { authMiddleware,adminMiddleware } from "../middlewares/auth";
import { CourseCreateSchema,SubjectCreateSchema,AssignTeacherSchema, CourseAssignmentSchema } from "../types/types";
export const router = Router();

router.post("/course",authMiddleware,adminMiddleware,async(req,res)=>{
    const parsedData = CourseCreateSchema.safeParse(req.body);
    if(!parsedData.success){
        return res.status(400).json({
            message:"Invalid data"
        })
    }   

    const course = await prisma.course.create({
        data: {
            title: parsedData.data.title,
            description: parsedData.data.description,
            imageUrl: parsedData.data.imageUrl,
            price: parsedData.data.price
        }
    })
    if(!course){
        return res.status(400).json({
            message:"Course not created"
        })
    }
    return res.status(200).json({
        message:"Course created",
        course
    })
})

router.put("/course/:courseId",authMiddleware,adminMiddleware,async(req,res)=>{
    const courseId = req.params.courseId as string;
    const parsedData = CourseCreateSchema.safeParse(req.body);
    if(!parsedData.success){
        return res.status(400).json({
            message:"Invalid data"
        })
    }   
    try {
      const course = await prisma.course.update({
        where: { id: courseId },
        data: {
          title: parsedData.data.title,
          description: parsedData.data.description,
          imageUrl: parsedData.data.imageUrl,
          price: parsedData.data.price
        }
      });

      return res.status(200).json({
        message: "Course updated successfully",
        course
      });
    } catch {
      return res.status(404).json({
        message: "Course not found"
      });
    }
})

router.post("/course/:courseId/publish",authMiddleware,adminMiddleware,async(req,res)=>{
    const courseId = req.params.courseId as string;
    if(!courseId){
        return res.status(400).json({
            message:"Invalid course id"
        })
    }

    const course = await prisma.course.findUnique({
        where: {
            id: courseId
        }
    })
    if(course?.isPublished){
        return res.status(400).json({
            message:"Course already published"
        })
    }
    const updatedCourse = await prisma.course.update({
        where: {
            id: courseId as string
        },
        data: {
            isPublished: true
        }
    })
    return res.status(200).json({
        message:"Course published",
        updatedCourse
    })
})

router.get("/courses",authMiddleware,adminMiddleware,async(req,res)=>{
  const courses = await prisma.course.findMany({
    orderBy: {
      createdAt: "desc"
    },
    include: {
      assignments: {
        include: {
          teacher: true
        }
      }
    }
  })
    return res.status(200).json({
        message:"Courses fetched",
        courses
    })
})

router.post("/courses/:courseId/assignments",authMiddleware,adminMiddleware,async(req,res)=>{
  const courseId = req.params.courseId as string;
  if(!courseId){
    return res.status(400).json({
      message:"Invalid course id"
    })
  }

  const parsedData = CourseAssignmentSchema.safeParse(req.body);
  if(!parsedData.success){
    return res.status(400).json({
      message:"Invalid data"
    })
  }

  const course = await prisma.course.findUnique({
    where: { id: courseId }
  });

  if(!course){
    return res.status(404).json({
      message:"Course not found"
    })
  }

  const teacher = await prisma.user.findUnique({
    where: { id: parsedData.data.teacherId }
  });

  if(!teacher || teacher.role !== "TEACHER"){
    return res.status(400).json({
      message:"Invalid teacher"
    })
  }

  const assignment = await prisma.courseAssignment.upsert({
    where: {
      courseId_teacherId: {
        courseId,
        teacherId: parsedData.data.teacherId
      }
    },
    update: {},
    create: {
      courseId,
      teacherId: parsedData.data.teacherId
    },
    include: {
      teacher: true
    }
  });

  return res.status(200).json({
    message:"Teacher assigned to course",
    assignment
  })
})

router.get("/courses/:courseId/assignments",authMiddleware,adminMiddleware,async(req,res)=>{
  const courseId = req.params.courseId as string;
  if(!courseId){
    return res.status(400).json({
      message:"Invalid course id"
    })
  }

  const assignments = await prisma.courseAssignment.findMany({
    where: { courseId },
    include: {
      teacher: true
    },
    orderBy: {
      assignedAt: "desc"
    }
  });

  return res.status(200).json({
    assignments
  })
})

router.post("/courses/:courseId/subjects",authMiddleware,adminMiddleware,async(req,res)=>{
  const courseId = req.params.courseId as string;
  if(!courseId){
    return res.status(400).json({
      message:"Invalid course id"
    })
  }
    const parsedData = SubjectCreateSchema.safeParse(req.body);
    if (!parsedData.success) {
      return res.status(400).json({
        message: "Invalid data"
      });
    }
    const { name, teacherId } = parsedData.data;
    const course = await prisma.course.findUnique({
      where: { id: courseId }
    });

    if (!course) {
      return res.status(404).json({
        message: "Course not found"
      });
    }
    const teacher = await prisma.user.findUnique({
      where: { id: teacherId }
    });

    if (!teacher || teacher.role !== "TEACHER") {
      return res.status(400).json({
        message: "Invalid teacher"
      });
    }
    const subject = await prisma.subject.create({
      data: {
        name,
        courseId,
        teacherId
      }
    });
    return res.status(201).json({
      message: "Subject added to course",
      subject
    });

})

router.get("/courses/:courseId/subjects",authMiddleware,adminMiddleware,async(req,res)=>{
  const courseId = req.params.courseId as string;
  if(!courseId){
    return res.status(400).json({
      message: "Invalid course id"
    })
  }

  const subjects = await prisma.subject.findMany({
    where: { courseId },
    include: {
      teacher: {
        select: {
          id: true,
          name: true,
          email: true,
          avatarUrl: true
        }
      }
    },
    orderBy: {
      name: "asc"
    }
  });

  return res.status(200).json({ subjects });
})

router.put("/subjects/:subjectId/assign-teacher",authMiddleware,adminMiddleware,async(req,res)=>{
    const subjectId = req.params.subjectId as string;
    const parsedData = AssignTeacherSchema.safeParse(req.body);
    if (!parsedData.success) {
      return res.status(400).json({
        message: "Invalid data"
      });
    }
    const { teacherId } = parsedData.data;
    const subject = await prisma.subject.findUnique({
      where: { id: subjectId }
    });

    if (!subject) {
      return res.status(404).json({
        message: "Subject not found"
      });
    }

    const teacher = await prisma.user.findUnique({
      where: { id: teacherId }
    });

    if (!teacher || teacher.role !== "TEACHER") {
      return res.status(400).json({
        message: "Invalid teacher"
      });
    }

    const updatedSubject = await prisma.subject.update({
      where: { id: subjectId },
      data: {
        teacherId
      }
    });

    return res.status(200).json({
      message: "Teacher assigned to subject",
      subject: updatedSubject
    });

})


router.get("/teachers",authMiddleware,adminMiddleware,async(req,res)=>{
    const teachers = await prisma.user.findMany({
        where: {
            role: "TEACHER"
        },
        select: {
          id: true,
          name: true,
          email: true,
          role: true,
          avatarUrl: true,
          createdAt: true
        },
        orderBy: {
          createdAt: "desc"
        }
    })
    if(!teachers){
        return res.status(404).json({
            message:"Teachers not found"
        })
    }
    return res.status(200).json({
        message:"Teachers fetched",
        teachers
    })
})