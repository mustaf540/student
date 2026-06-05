export interface User {
  id: string;
  username: string;
  email: string;
  name: string;
  role: 'admin' | 'staff';
  createdAt: string;
}

export interface Department {
  id: string;
  name: string;
  description: string;
  createdAt: string;
}

export interface Class {
  id: string;
  name: string;
  departmentId: string;
  departmentName?: string; // Hydrated
  academicYear: string;
  createdAt: string;
}

export interface Student {
  id: string;
  studentId: string;
  firstName: string;
  lastName: string;
  gender: 'Male' | 'Female' | 'Other';
  dateOfBirth: string;
  email: string;
  phone: string;
  address: string;
  departmentId: string;
  departmentName?: string; // Hydrated
  classId: string;
  className?: string; // Hydrated
  registrationDate: string;
  photo?: string;
  createdAt: string;
}

export interface Teacher {
  id: string;
  teacherId: string;
  fullName: string;
  email: string;
  phone: string;
  qualification: string;
  departmentId: string;
  departmentName?: string; // Hydrated
  photo?: string;
  createdAt: string;
}

export interface Course {
  id: string;
  code: string;
  name: string;
  creditHours: number;
  departmentId: string;
  departmentName?: string; // Hydrated
  createdAt: string;
}

export interface Attendance {
  id: string;
  studentId: string;
  studentName?: string; // Hydrated
  studentRollNo?: string; // Hydrated
  date: string;
  status: 'Present' | 'Absent' | 'Late';
  createdAt: string;
}

export interface Result {
  id: string;
  studentId: string;
  studentName?: string; // Hydrated
  studentRollNo?: string; // Hydrated
  courseId: string;
  courseName?: string; // Hydrated
  courseCode?: string; // Hydrated
  marks: number;
  grade: string;
  gpa: number;
  semester: string;
  createdAt: string;
}

export interface AcademicSettings {
  systemName: string;
  academicYear: string;
  gradingScale: {
    A: number;
    B: number;
    C: number;
    D: number;
    F: number;
  };
  contactEmail: string;
}

export interface SystemStats {
  totalStudents: number;
  totalTeachers: number;
  totalCourses: number;
  totalClasses: number;
  totalDepartments: number;
}
