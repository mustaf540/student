import fs from 'fs';
import path from 'path';
import bcrypt from 'bcryptjs';
import { 
  User, 
  Student, 
  Teacher, 
  Department, 
  Course, 
  Class, 
  Attendance, 
  Result, 
  AcademicSettings 
} from '../types';

const DB_FILE_PATH = path.join(process.cwd(), 'src', 'data', 'database.json');

export interface DatabaseSchema {
  users: User[];
  departments: Department[];
  classes: Class[];
  teachers: Teacher[];
  students: Student[];
  courses: Course[];
  attendance: Attendance[];
  results: Result[];
  settings: AcademicSettings;
}

// Initial seeding helper
const getInitialSeedData = (): DatabaseSchema => {
  const salt = bcrypt.genSaltSync(10);
  const hashedPassword = bcrypt.hashSync('password123', salt);

  const departments: Department[] = [
    { id: 'dept-cs', name: 'Computer Science & Engineering', description: 'Focuses on computing theory, systems, web development, software engineering, and artificial intelligence.', createdAt: '2026-01-10T08:00:00Z' },
    { id: 'dept-ee', name: 'Electrical & Electronics', description: 'Deals with the study and applications of electricity, electronics, power grids, and electromagnetism.', createdAt: '2026-01-12T09:00:00Z' },
    { id: 'dept-me', name: 'Mechanical Engineering', description: 'Focuses on thermal devices, machines, advanced robotics, manufacturing, and computer-aided designs.', createdAt: '2026-01-15T11:00:00Z' },
    { id: 'dept-ba', name: 'Business Administration', description: 'Undergraduate study in banking, accounts, management concepts, start-ups, and corporate marketing.', createdAt: '2026-01-20T10:00:00Z' }
  ];

  const classes: Class[] = [
    { id: 'class-cs1', name: 'CS-Freshman', departmentId: 'dept-cs', academicYear: '2025-2026', createdAt: '2026-02-01T08:00:00Z' },
    { id: 'class-cs2', name: 'CS-Sophomore', departmentId: 'dept-cs', academicYear: '2025-2026', createdAt: '2026-02-01T08:30:00Z' },
    { id: 'class-ee1', name: 'EE-Junior', departmentId: 'dept-ee', academicYear: '2025-2026', createdAt: '2026-02-05T09:00:00Z' },
    { id: 'class-ba1', name: 'BA-Senior', departmentId: 'dept-ba', academicYear: '2025-2026', createdAt: '2026-02-10T10:00:00Z' }
  ];

  const teachers: Teacher[] = [
    { id: 'teach-1', teacherId: 'TCH-001', fullName: 'Dr. Alan Turing', email: 'a.turing@school.edu', phone: '+1 (555) 234-5678', qualification: 'Ph.D. in Computer Science', departmentId: 'dept-cs', photo: 'https://images.unsplash.com/photo-1534528741775-53994a69daeb?w=300&auto=format&fit=crop&q=80', createdAt: '2026-03-01T08:00:00Z' },
    { id: 'teach-2', teacherId: 'TCH-002', fullName: 'Dr. Nikola Tesla', email: 'n.tesla@school.edu', phone: '+1 (555) 987-6543', qualification: 'Ph.D. in Electrical Engineering', departmentId: 'dept-ee', photo: 'https://images.unsplash.com/photo-1507003211169-0a1dd7228f2d?w=300&auto=format&fit=crop&q=80', createdAt: '2026-03-02T09:00:00Z' },
    { id: 'teach-3', teacherId: 'TCH-003', fullName: 'Prof. Ada Lovelace', email: 'ada.love@school.edu', phone: '+1 (555) 345-6789', qualification: 'M.S. in Advanced Mathematics', departmentId: 'dept-cs', photo: 'https://images.unsplash.com/photo-1494790108377-be9c29b29330?w=300&auto=format&fit=crop&q=80', createdAt: '2026-03-05T10:15:00Z' },
    { id: 'teach-4', teacherId: 'TCH-004', fullName: 'Dr. Marie Curie', email: 'm.curie@school.edu', phone: '+1 (555) 876-5432', qualification: 'Ph.D. in Physics & Chemistry', departmentId: 'dept-me', photo: 'https://images.unsplash.com/photo-1544005313-94ddf0286df2?w=300&auto=format&fit=crop&q=80', createdAt: '2026-03-06T11:00:00Z' }
  ];

  const students: Student[] = [
    {
      id: 'stud-1',
      studentId: 'STU-2026-001',
      firstName: 'James',
      lastName: 'Smith',
      gender: 'Male',
      dateOfBirth: '2005-04-12',
      email: 'james.smith@student.edu',
      phone: '+1 (555) 123-0001',
      address: '742 Evergreen Terrace, Springfield',
      departmentId: 'dept-cs',
      classId: 'class-cs1',
      registrationDate: '2026-05-10',
      photo: 'https://images.unsplash.com/photo-1539571696357-5a69c17a67c6?w=300&auto=format&fit=crop&q=80',
      createdAt: '2026-05-10T08:00:00Z'
    },
    {
      id: 'stud-2',
      studentId: 'STU-2026-002',
      firstName: 'Emily',
      lastName: 'Johnson',
      gender: 'Female',
      dateOfBirth: '2004-09-22',
      email: 'emily.j@student.edu',
      phone: '+1 (555) 123-0002',
      address: '12 Oak Ridge Road, Riverdale',
      departmentId: 'dept-cs',
      classId: 'class-cs2',
      registrationDate: '2026-05-11',
      photo: 'https://images.unsplash.com/photo-1517841905240-472988babdf9?w=300&auto=format&fit=crop&q=80',
      createdAt: '2026-05-11T09:00:00Z'
    },
    {
      id: 'stud-3',
      studentId: 'STU-2026-003',
      firstName: 'Michael',
      lastName: 'Brown',
      gender: 'Male',
      dateOfBirth: '2003-12-05',
      email: 'm.brown@student.edu',
      phone: '+1 (555) 123-0003',
      address: '56 Elm St, Metropolis',
      departmentId: 'dept-ee',
      classId: 'class-ee1',
      registrationDate: '2026-05-12',
      photo: 'https://images.unsplash.com/photo-1500648767791-00dcc994a43e?w=300&auto=format&fit=crop&q=80',
      createdAt: '2026-05-12T10:00:00Z'
    },
    {
      id: 'stud-4',
      studentId: 'STU-2026-004',
      firstName: 'Sophia',
      lastName: 'Davis',
      gender: 'Female',
      dateOfBirth: '2004-01-30',
      email: 'sophia.d@student.edu',
      phone: '+1 (555) 123-0004',
      address: '109 Baker Street, London',
      departmentId: 'dept-ba',
      classId: 'class-ba1',
      registrationDate: '2026-05-13',
      photo: 'https://images.unsplash.com/photo-1544717305-2782549b5136?w=300&auto=format&fit=crop&q=80',
      createdAt: '2026-05-13T11:00:00Z'
    },
    {
      id: 'stud-5',
      studentId: 'STU-2026-005',
      firstName: 'Daniel',
      lastName: 'Wilson',
      gender: 'Male',
      dateOfBirth: '2005-02-15',
      email: 'd.wilson@student.edu',
      phone: '+1 (555) 123-0005',
      address: '221B Baker St, London',
      departmentId: 'dept-cs',
      classId: 'class-cs1',
      registrationDate: '2026-05-14',
      photo: 'https://images.unsplash.com/photo-1522075469751-3a6694fb2f61?w=300&auto=format&fit=crop&q=80',
      createdAt: '2026-05-14T10:30:00Z'
    },
    {
      id: 'stud-6',
      studentId: 'STU-2026-006',
      firstName: 'Amara',
      lastName: 'Okafor',
      gender: 'Female',
      dateOfBirth: '2005-07-08',
      email: 'a.okafor@student.edu',
      phone: '+1 (555) 123-0006',
      address: '43 Marina Road, Lagos',
      departmentId: 'dept-cs',
      classId: 'class-cs2',
      registrationDate: '2026-05-15',
      photo: 'https://images.unsplash.com/photo-1531123897727-8f129e1688ce?w=300&auto=format&fit=crop&q=80',
      createdAt: '2026-05-15T09:12:00Z'
    }
  ];

  const courses: Course[] = [
    { id: 'course-1', code: 'CS-101', name: 'Intro to High Level Programming', creditHours: 4, departmentId: 'dept-cs', createdAt: '2026-04-01T08:00:00Z' },
    { id: 'course-2', code: 'CS-201', name: 'Data Structures & Algorithms', creditHours: 4, departmentId: 'dept-cs', createdAt: '2026-04-02T08:00:00Z' },
    { id: 'course-3', code: 'EE-102', name: 'Basic Analog & Digital Circuits', creditHours: 3, departmentId: 'dept-ee', createdAt: '2026-04-03T08:00:00Z' },
    { id: 'course-4', code: 'BA-301', name: 'Corporate Management Principles', creditHours: 3, departmentId: 'dept-ba', createdAt: '2026-04-04T08:00:00Z' }
  ];

  // Set mock attendance dates for past days
  const todayStr = '2026-06-05';
  const yesterdayStr = '2026-06-04';
  const dayBeforeStr = '2026-06-03';

  const attendance: Attendance[] = [
    // Today
    { id: 'att-1', studentId: 'stud-1', date: todayStr, status: 'Present', createdAt: '2026-06-05T08:15:00Z' },
    { id: 'att-2', studentId: 'stud-2', date: todayStr, status: 'Present', createdAt: '2026-06-05T08:10:00Z' },
    { id: 'att-3', studentId: 'stud-3', date: todayStr, status: 'Absent', createdAt: '2026-06-05T08:30:00Z' },
    { id: 'att-4', studentId: 'stud-4', date: todayStr, status: 'Late', createdAt: '2026-06-05T08:45:00Z' },
    { id: 'att-5', studentId: 'stud-5', date: todayStr, status: 'Present', createdAt: '2026-06-05T08:05:00Z' },
    { id: 'att-6', studentId: 'stud-6', date: todayStr, status: 'Present', createdAt: '2026-06-05T08:11:00Z' },

    // Yesterday
    { id: 'att-7', studentId: 'stud-1', date: yesterdayStr, status: 'Present', createdAt: '2026-06-04T08:12:00Z' },
    { id: 'att-8', studentId: 'stud-2', date: yesterdayStr, status: 'Late', createdAt: '2026-06-04T08:42:00Z' },
    { id: 'att-9', studentId: 'stud-3', date: yesterdayStr, status: 'Present', createdAt: '2026-06-04T08:15:00Z' },
    { id: 'att-10', studentId: 'stud-4', date: yesterdayStr, status: 'Present', createdAt: '2026-06-04T08:08:00Z' },
    { id: 'att-11', studentId: 'stud-5', date: yesterdayStr, status: 'Absent', createdAt: '2026-06-04T09:00:00Z' },
    { id: 'att-12', studentId: 'stud-6', date: yesterdayStr, status: 'Present', createdAt: '2026-06-04T08:15:00Z' },

    // Day before
    { id: 'att-13', studentId: 'stud-1', date: dayBeforeStr, status: 'Present', createdAt: '2026-06-03T08:15:00Z' },
    { id: 'att-14', studentId: 'stud-2', date: dayBeforeStr, status: 'Present', createdAt: '2026-06-03T08:10:00Z' },
    { id: 'att-15', studentId: 'stud-3', date: dayBeforeStr, status: 'Present', createdAt: '2026-06-03T08:05:00Z' },
    { id: 'att-16', studentId: 'stud-4', date: dayBeforeStr, status: 'Present', createdAt: '2026-06-03T08:12:00Z' },
    { id: 'att-17', studentId: 'stud-5', date: dayBeforeStr, status: 'Present', createdAt: '2026-06-03T08:11:00Z' },
    { id: 'att-18', studentId: 'stud-6', date: dayBeforeStr, status: 'Present', createdAt: '2026-06-03T08:18:00Z' }
  ];

  const results: Result[] = [
    // Course 1 (CS-101) Results
    { id: 'res-1', studentId: 'stud-1', courseId: 'course-1', marks: 88, grade: 'A', gpa: 4.0, semester: 'Spring 2026', createdAt: '2026-05-25T14:30:00Z' },
    { id: 'res-2', studentId: 'stud-2', courseId: 'course-1', marks: 95, grade: 'A', gpa: 4.0, semester: 'Spring 2026', createdAt: '2026-05-25T14:35:00Z' },
    { id: 'res-3', studentId: 'stud-5', courseId: 'course-1', marks: 73, grade: 'B', gpa: 3.0, semester: 'Spring 2026', createdAt: '2026-05-25T14:40:00Z' },
    { id: 'res-4', studentId: 'stud-6', courseId: 'course-1', marks: 82, grade: 'A', gpa: 4.0, semester: 'Spring 2026', createdAt: '2026-05-25T14:45:00Z' },

    // Course 2 (CS-201) Results
    { id: 'res-5', studentId: 'stud-1', courseId: 'course-2', marks: 64, grade: 'C', gpa: 2.0, semester: 'Spring 2026', createdAt: '2026-05-26T10:00:00Z' },
    { id: 'res-6', studentId: 'stud-2', courseId: 'course-2', marks: 91, grade: 'A', gpa: 4.0, semester: 'Spring 2026', createdAt: '2026-05-26T10:05:00Z' },
    { id: 'res-7', studentId: 'stud-6', courseId: 'course-2', marks: 78, grade: 'B', gpa: 3.0, semester: 'Spring 2026', createdAt: '2026-05-26T10:10:00Z' },

    // Course 3 (EE-102) Results
    { id: 'res-8', studentId: 'stud-3', courseId: 'course-3', marks: 86, grade: 'A', gpa: 4.0, semester: 'Spring 2026', createdAt: '2026-05-26T11:00:00Z' },

    // Course 4 (BA-301) Results
    { id: 'res-9', studentId: 'stud-4', courseId: 'course-4', marks: 92, grade: 'A', gpa: 4.0, semester: 'Spring 2026', createdAt: '2026-05-26T12:00:00Z' }
  ];

  const settings: AcademicSettings = {
    systemName: 'Universal Academy SMS',
    academicYear: '2025-2026',
    gradingScale: {
      A: 85,
      B: 70,
      C: 55,
      D: 40,
      F: 0
    },
    contactEmail: 'admin@academy.edu'
  };

  const users: User[] = [
    {
      id: 'usr-admin',
      username: 'admin',
      email: 'admin@academy.edu',
      name: 'Super Admin',
      role: 'admin',
      createdAt: '2026-01-01T00:00:00Z'
    },
    {
      id: 'usr-staff',
      username: 'staff',
      email: 'staff@academy.edu',
      name: 'Academic Staff',
      role: 'staff',
      createdAt: '2026-01-02T00:00:00Z'
    }
  ];

  // We write the raw user seed hash mapping internally
  return {
    users,
    departments,
    classes,
    teachers,
    students,
    courses,
    attendance,
    results,
    settings
  };
};

export class Database {
  private data: DatabaseSchema;

  constructor() {
    this.data = this.load();
  }

  private load(): DatabaseSchema {
    try {
      if (fs.existsSync(DB_FILE_PATH)) {
        const fileContent = fs.readFileSync(DB_FILE_PATH, 'utf-8');
        return JSON.parse(fileContent);
      }
    } catch (e) {
      console.error('Error loading database. Resetting to initial seed properties.', e);
    }
    
    // Seed and write
    const initial = getInitialSeedData();
    this.save(initial);
    
    // Maintain a separate passwords map file so we don't clear password registrations
    const passwordsPath = path.join(process.cwd(), 'src', 'data', 'passwords.json');
    if (!fs.existsSync(passwordsPath)) {
      const parentDir = path.dirname(passwordsPath);
      if (!fs.existsSync(parentDir)) {
        fs.mkdirSync(parentDir, { recursive: true });
      }
      fs.writeFileSync(
        passwordsPath,
        JSON.stringify({
          'usr-admin': bcrypt.hashSync('password123', 10),
          'usr-staff': bcrypt.hashSync('staff123', 10)
        }, null, 2)
      );
    }

    return initial;
  }

  private save(data: DatabaseSchema): void {
    try {
      const parentDir = path.dirname(DB_FILE_PATH);
      if (!fs.existsSync(parentDir)) {
        fs.mkdirSync(parentDir, { recursive: true });
      }
      fs.writeFileSync(DB_FILE_PATH, JSON.stringify(data, null, 2), 'utf-8');
      this.data = data;
    } catch (e) {
      console.error('Failed to write database schema', e);
    }
  }

  public getData(): DatabaseSchema {
    return this.data;
  }

  public updateData(updater: (db: DatabaseSchema) => void): void {
    const current = this.load();
    updater(current);
    this.save(current);
  }

  public getPasswords(): Record<string, string> {
    const passwordsPath = path.join(process.cwd(), 'src', 'data', 'passwords.json');
    if (fs.existsSync(passwordsPath)) {
      try {
        return JSON.parse(fs.readFileSync(passwordsPath, 'utf-8'));
      } catch {
        return {};
      }
    }
    return {};
  }

  public savePassword(userId: string, hash: string): void {
    const passwordsPath = path.join(process.cwd(), 'src', 'data', 'passwords.json');
    const passwords = this.getPasswords();
    passwords[userId] = hash;
    try {
      fs.writeFileSync(passwordsPath, JSON.stringify(passwords, null, 2));
    } catch (err) {
      console.error('Failed writing password credentials block', err);
    }
  }
}

export const db = new Database();
