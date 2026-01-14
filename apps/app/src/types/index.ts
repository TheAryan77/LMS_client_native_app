export interface User {
  id: string;
  name: string;
  email: string;
  role: 'ADMIN' | 'TEACHER' | 'STUDENT';
}

export interface Course {
  id: string;
  title: string;
  description: string;
  imageUrl: string;
  price: number;
  isPublished: boolean;
  createdAt: string;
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
