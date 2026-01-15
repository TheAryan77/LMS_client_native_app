import { Router } from "express";
import { prisma } from "db";
import { authMiddleware } from "../middlewares/auth";
import type { AuthRequest } from "../middlewares/auth";

export const router = Router();

router.post("/", authMiddleware, async (req: AuthRequest, res) => {
  const { courseId } = req.body;

  if (!courseId || typeof courseId !== "string") {
    return res.status(400).json({
      message: "courseId is required"
    });
  }

  const authUser = req.user;
  if (!authUser || typeof authUser.userId !== "string") {
    return res.status(401).json({
      message: "Unauthorized"
    });
  }

  const course = await prisma.course.findUnique({
    where: { id: courseId }
  });

  if (!course || !course.isPublished) {
    return res.status(404).json({
      message: "Course not available"
    });
  }

  const existingEnrollment = await prisma.enrollment.findUnique({
    where: {
      userId_courseId: {
        userId: authUser.userId,
        courseId
      }
    },
    include: {
      course: true
    }
  });

  if (existingEnrollment) {
    return res.status(200).json(existingEnrollment);
  }

  const enrollment = await prisma.enrollment.create({
    data: {
      userId: authUser.userId,
      courseId,
      status: "SUCCESS"
    },
    include: {
      course: true
    }
  });

  return res.status(201).json(enrollment);
});

router.get("/my", authMiddleware, async (req: AuthRequest, res) => {
  const authUser = req.user;
  if (!authUser || typeof authUser.userId !== "string") {
    return res.status(401).json({
      message: "Unauthorized"
    });
  }

  const enrollments = await prisma.enrollment.findMany({
    where: {
      userId: authUser.userId,
      status: "SUCCESS"
    },
    include: {
      course: true
    },
    orderBy: {
      createdAt: "desc"
    }
  });

  return res.status(200).json(enrollments);
});
