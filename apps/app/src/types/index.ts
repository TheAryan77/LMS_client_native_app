export interface StudentProfile {
  school?: string;
  class?: string;
  board?: string | null;
}

export interface TeacherProfile {
  experience?: string | null;
  bio?: string | null;
}

export interface User {
  id: string;
  name: string;
  email: string;
  role: 'ADMIN' | 'TEACHER' | 'STUDENT';
  avatarUrl?: string | null;
  createdAt?: string;
  studentProfile?: StudentProfile | null;
  teacherProfile?: TeacherProfile | null;
}

export interface CourseAssignment {
  id: string;
  courseId: string;
  teacherId: string;
  assignedAt: string;
  course?: Course;
  teacher?: User;
}

export interface Subject {
  id: string;
  name: string;
  courseId: string;
  teacherId: string;
  course?: Course;
  teacher?: User | null;
  lectures?: Lecture[];
  quizzes?: Quiz[];
}

export interface Lecture {
  id: string;
  title: string;
  videoKey: string;
  order: number;
  subjectId: string;
}

export interface Course {
  id: string;
  title: string;
  description: string;
  imageUrl: string;
  price: number;
  isPublished: boolean;
  createdAt: string;
  subject?: string;
  assignments?: CourseAssignment[];
  subjects?: Subject[];
}

export interface Quiz {
  id: string;
  title: string;
  subjectId: string;
  questions: Question[];
}

export interface Question {
  id: string;
  text: string;
  options: string[];
  correctOption: number;
}

export interface Enrollment {
  id: string;
  userId: string;
  courseId: string;
  course: Course;
  status: string;
}
