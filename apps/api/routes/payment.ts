import Router from "express"
import { authMiddleware } from "../middlewares/auth";
export const router = Router();
import {prisma} from "db"


router.post("/create",authMiddleware,async(req,res)=>{
    const { courseId } = req.body;
    const userId = req.user!.userId;

    if (!courseId) {
      return res.status(400).json({ message: "courseId required" });
    }

    const course = await prisma.course.findUnique({
      where: { id: courseId }
    });

    if (!course || !course.isPublished) {
      return res.status(404).json({ message: "Course not available" });
    }

    const existingEnrollment = await prisma.enrollment.findUnique({
      where: {
        userId_courseId: {
          userId,
          courseId
        }
      }
    });

    if (existingEnrollment) {
      return res.status(409).json({
        message: "Already enrolled"
      });
    }

    return res.status(200).json({
      message: "Payment initiated",
      amount: course.price,
      courseId
    });
})

router.post("/payments/verify",authMiddleware,async (req, res) => {
    const { courseId, success } = req.body;
    const userId = req.user!.userId;

    if (!courseId || success === undefined) {
      return res.status(400).json({
        message: "Invalid payment data"
      });
    }

    if (!success) {
      return res.status(400).json({
        message: "Payment failed"
      });
    }

    await prisma.enrollment.create({
      data: {
        userId,
        courseId,
        status: "SUCCESS"
      }
    });

    return res.status(200).json({
      message: "Payment verified & enrolled"
    });
  }
);