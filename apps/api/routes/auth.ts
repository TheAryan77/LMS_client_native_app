import Router from "express"
import { registerSchema,LoginSchema } from "../types/types";
import jwt from "jsonwebtoken";
import { authMiddleware,AuthRequest } from "../middlewares/auth";
import { prisma } from "db";
export const router = Router();

router.post("/register", async (req,res)=>{
    const parsedData = registerSchema.safeParse(req.body);

    if(!parsedData.success){
        return res.status(400).json({
            error: "Invalid data"
        })
    }

    if(await prisma.user.findUnique({
        where: {
            email: parsedData.data.email
        }
    })){
        return res.status(400).json({
            error: "User already exists"
        })
    }

    const user = await prisma.user.create({
        data: {
            name: parsedData.data.name,
            email: parsedData.data.email,
            password: parsedData.data.password,
            role: parsedData.data.role
        }
    })

    if(!user){
        return res.status(500).json({
            error: "Something went wrong"
        })
    }

    res.json({
        message:"Successfully registered"
    })
})

router.post("/login", async (req,res)=>{
    const parsedData = LoginSchema.safeParse(req.body);

    if(!parsedData.success){
        return res.status(400).json({
            error: "Invalid data"
        })
    }

    const user = await prisma.user.findUnique({
        where: {
            email: parsedData.data.email
        }
    })

    if(!user){
        return res.status(404).json({
            error: "User not found"
        })
    }


    res.json({
        token: jwt.sign(
            { userId: user.id, role: user.role },
            process.env.JWT_SECRET as string
        )
    })

})
router.get("/me", authMiddleware, async (req: AuthRequest, res) => {

  const userId = req.user!.userId;

  const user = await prisma.user.findUnique({
    where: { id: userId },
    select: {
      id: true,
      name: true,
      email: true,
      role: true,
      createdAt: true,
      studentProfile: true,
      teacherProfile: true
    }
  });

  if (!user) {
    return res.status(404).json({ message: "User not found" });
  }

  res.json(user);
});