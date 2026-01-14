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
    board: z.string(),
})
export const TeacherProfileSchema = z.object({
    experience: z.string(),
    bio:z.string()
})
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