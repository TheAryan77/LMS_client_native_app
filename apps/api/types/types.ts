import z from "zod";


export const registerSchema = z.object({
    name: z.string(),
    email: z.string().email(),
    password: z.string(),
    role: z.enum(["ADMIN", "TEACHER", "STUDENT"]),
});

export const LoginSchema = z.object({
    email: z.string().email(),
    password: z.string(),
})
export const studentProfileSchema = z.object({
  school: z.string(),
  class: z.string(),
  board: z.string().optional().nullable(),
})
export const TeacherProfileSchema = z.object({
  experience: z.string().optional(),
  bio:z.string().optional()
})
export const StudentProfileUpdateSchema = studentProfileSchema.partial();
export const TeacherProfileUpdateSchema = TeacherProfileSchema.partial();
export const CourseCreateSchema = z.object({
    title: z.string(),
    description: z.string(),
    price: z.int(),
    imageUrl: z.string(),
})

export const SubjectCreateSchema = z.object({
  name: z.string().min(1),
  teacherId: z.string().uuid()
});
export const AssignTeacherSchema = z.object({
  teacherId: z.string()
})
export const CourseAssignmentSchema = z.object({
  teacherId: z.string().uuid()
})
export const LectureSchema = z.object({
    title: z.string(),
    videoKey:z.string(),
})

export const QuestionSchema = z.object({
  text: z.string().min(1),
  options: z.array(z.string()).min(2),
  correctOption: z.number().int().nonnegative()
});

export const AddQuestionsSchema = z.object({
  questions: z.array(QuestionSchema).min(1)
});
export const UpdateQuizSchema = z.object({
  title: z.string().min(1)
});
export const UserProfileUpdateSchema = z.object({
  name: z.string().min(1).optional(),
  avatarUrl: z.union([z.string().url(), z.literal("")]).optional()
});