import { Router } from "express";
import { AddQuestionsSchema, UpdateQuizSchema, LectureSchema } from "../types/types";
import { authMiddleware } from "../middlewares/auth";
import type { AuthRequest } from "../middlewares/auth";
import { prisma } from "db";

export const router = Router();

router.get("/subjects", authMiddleware, async (req: AuthRequest, res) => {
  const authUser = req.user;
  if (!authUser || typeof authUser.userId !== "string") {
    return res.status(401).json({
      message: "Unauthorized"
    });
  }

  const subjects = await prisma.subject.findMany({
    where: {
      teacherId: authUser.userId
    },
    include: {
      course: true
    }
  });

  if (subjects.length === 0) {
    return res.status(404).json({
      message: "No subjects assigned"
    });
  }

  return res.status(200).json({ subjects });
});

router.get("/courses/assigned", authMiddleware, async (req: AuthRequest, res) => {
  const authUser = req.user;
  if (!authUser || typeof authUser.userId !== "string") {
    return res.status(401).json({
      message: "Unauthorized"
    });
  }

  if (authUser.role !== "TEACHER") {
    return res.status(403).json({
      message: "Teacher access required"
    });
  }

  const assignments = await prisma.courseAssignment.findMany({
    where: {
      teacherId: authUser.userId
    },
    include: {
      course: true
    },
    orderBy: {
      assignedAt: "desc"
    }
  });

  return res.status(200).json({ assignments });
});

router.post("/subjects/:subjectId/lectures", authMiddleware, async (req: AuthRequest, res) => {
  const { subjectId } = req.params;
  if (!subjectId || typeof subjectId !== "string") {
    return res.status(400).json({
      message: "Subject id not found"
    });
  }

  const authUser = req.user;
  if (!authUser || typeof authUser.userId !== "string") {
    return res.status(401).json({
      message: "Unauthorized"
    });
  }

  if (authUser.role !== "TEACHER") {
    return res.status(403).json({
      message: "Teacher access required"
    });
  }

  const parsedData = LectureSchema.safeParse(req.body);
  if (!parsedData.success) {
    return res.status(400).json({
      message: "Invalid data"
    });
  }

  const subject = await prisma.subject.findUnique({
    where: {
      id: subjectId
    },
    include: {
      lectures: true
    }
  });

  if (!subject || subject.teacherId !== authUser.userId) {
    return res.status(404).json({
      message: "Subject not found"
    });
  }

  const lecture = await prisma.lecture.create({
    data: {
      title: parsedData.data.title,
      videoKey: parsedData.data.videoKey,
      order: subject.lectures.length + 1,
      subject: {
        connect: { id: subjectId }
      }
    }
  });

  return res.status(201).json({
    message:"Lecture created",
    lecture });
});

router.post("/subjects/:subjectId/quizzes",authMiddleware,async(req,res)=>{
    const subjectId = req.params.subjectId as string;
    const authUser = req.user;
    if(!subjectId){
        return res.send({
            message:"subject id not found!"
        })
    }
    if(authUser?.role!="TEACHER"){
        return res.status(400).send({
            message:"You're not authorized to create a quiz"
        })
    }
    const {title} = req.body;
    const quiz =await prisma.quiz.create({
        data:{
            title,
            subjectId
        }
    })
    if(!quiz){
        return res.status(400).send({
            message:"Quiz not created"
        })
    }
    return res.status(200).send({
        message:"Quiz created",
        quiz
    })
})

router.post("/quizzes/:quizId/questions",authMiddleware,async(req,res)=>{
    const quizId = req.params.quizId as string;
    const teacherId = req.user!.userId;
    const parsedData = AddQuestionsSchema.safeParse(req.body);
    if(!parsedData.success){
        return res.status(400).send({
            message:"Invalid data"
        })
    }   
    const quiz = await prisma.quiz.findUnique({
        where:{
            id:quizId
        },
        include: {
        subject: true
      }
    }) 
    if (!quiz || quiz.subject.teacherId !== teacherId) {
      return res.status(403).json({
        message: "Not allowed to modify this quiz"
      });
    }
    const questionsData = parsedData.data.questions.map(q => ({
      quizId,
      text: q.text,
      options: q.options,
      correctOption: q.correctOption
    }));

    await prisma.question.createMany({
      data: questionsData
    });

    return res.status(201).json({
      message: "Questions added successfully",
      count: questionsData.length
    });
})

router.put("/quizzes/:quizId",authMiddleware,async(req,res)=>{
    const quizId  = req.params.quizId as string;
    const teacherId = req.user!.userId;

    const parsed = UpdateQuizSchema.safeParse(req.body);
    if (!parsed.success) {
      return res.status(400).json({
        message: "Invalid data",
      });
    }
    const quiz = await prisma.quiz.findUnique({
      where: { id: quizId },
      include: {
        subject: true
      }
    });

    if (!quiz || quiz.subject.teacherId !== teacherId) {
      return res.status(403).json({
        message: "Not allowed to update this quiz"
      });
    }

    const updatedQuiz = await prisma.quiz.update({
      where: { id: quizId },
      data: {
        title: parsed.data.title
      }
    });

    return res.status(200).json({
      message: "Quiz updated successfully",
      quiz: updatedQuiz
    });
})


router.delete("/quizzes/:quizId",authMiddleware,async(req,res)=>{
    const quizId  = req.params.quizId as string;
    const teacherId = req.user!.userId;


    const quiz = await prisma.quiz.findUnique({
      where: { id: quizId },
      include: {
        subject: true
      }
    });

    if (!quiz || quiz.subject.teacherId !== teacherId) {
      return res.status(403).json({
        message: "Not allowed to delete this quiz"
      });
    }

    await prisma.quiz.delete({
      where: { id: quizId }
    });

    return res.status(200).json({
      message: "Quiz deleted successfully"
    });
})