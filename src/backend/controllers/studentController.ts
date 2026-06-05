import { Request, Response } from 'express';
import { db } from '../db';
import { Student } from '../../types';

export const getStudents = (req: Request, res: Response): void => {
  const database = db.getData();
  const { search, departmentId, classId, gender } = req.query;

  let filtered = [...database.students];

  // Apply filters
  if (search) {
    const term = String(search).toLowerCase();
    filtered = filtered.filter(
      s => 
        s.firstName.toLowerCase().includes(term) ||
        s.lastName.toLowerCase().includes(term) ||
        s.studentId.toLowerCase().includes(term) ||
        s.email.toLowerCase().includes(term)
    );
  }

  if (departmentId) {
    filtered = filtered.filter(s => s.departmentId === departmentId);
  }

  if (classId) {
    filtered = filtered.filter(s => s.classId === classId);
  }

  if (gender) {
    filtered = filtered.filter(s => s.gender === gender);
  }

  // Hydrate with names
  const hydrated = filtered.map(s => {
    const dept = database.departments.find(d => d.id === s.departmentId);
    const cls = database.classes.find(c => c.id === s.classId);
    return {
      ...s,
      departmentName: dept ? dept.name : 'Unassigned',
      className: cls ? cls.name : 'Unassigned'
    };
  });

  res.json({ success: true, students: hydrated });
};

export const getStudentById = (req: Request, res: Response): void => {
  const { id } = req.params;
  const database = db.getData();

  const student = database.students.find(s => s.id === id || s.studentId === id);

  if (!student) {
    res.status(404).json({ success: false, message: 'Student not found.' });
    return;
  }

  // Hydrate student details
  const dept = database.departments.find(d => d.id === student.departmentId);
  const cls = database.classes.find(c => c.id === student.classId);

  const hydratedStudent = {
    ...student,
    departmentName: dept ? dept.name : 'Unassigned',
    className: cls ? cls.name : 'Unassigned'
  };

  // Aggregate their results
  const studentResults = database.results
    .filter(r => r.studentId === student.id)
    .map(r => {
      const course = database.courses.find(c => c.id === r.courseId);
      return {
        ...r,
        courseName: course ? course.name : 'Unknown Course',
        courseCode: course ? course.code : 'N/A'
      };
    });

  // Calculate GPA
  let totalCredits = 0;
  let weightedGpaPoints = 0;

  studentResults.forEach(r => {
    const course = database.courses.find(c => c.id === r.courseId);
    if (course) {
      const credits = course.creditHours;
      totalCredits += credits;
      weightedGpaPoints += r.gpa * credits;
    }
  });

  const cumulativeGpa = totalCredits > 0 ? parseFloat((weightedGpaPoints / totalCredits).toFixed(2)) : 0;

  // Aggregate attendance summary
  const studentAttendance = database.attendance.filter(a => a.studentId === student.id);
  const totalDays = studentAttendance.length;
  const presentDays = studentAttendance.filter(a => a.status === 'Present').length;
  const lateDays = studentAttendance.filter(a => a.status === 'Late').length;
  const absentDays = studentAttendance.filter(a => a.status === 'Absent').length;
  
  const attendancePercentage = totalDays > 0 ? parseFloat(((presentDays + lateDays * 0.5) / totalDays * 100).toFixed(1)) : 100;

  res.json({
    success: true,
    student: hydratedStudent,
    gpa: cumulativeGpa,
    totalCredits,
    results: studentResults,
    attendance: {
      records: studentAttendance,
      summary: {
        totalDays,
        presentDays,
        lateDays,
        absentDays,
        attendancePercentage
      }
    }
  });
};

export const createStudent = (req: Request, res: Response): void => {
  const { 
    studentId, 
    firstName, 
    lastName, 
    gender, 
    dateOfBirth, 
    email, 
    phone, 
    address, 
    departmentId, 
    classId, 
    registrationDate, 
    photo 
  } = req.body;

  if (!studentId || !firstName || !lastName || !gender || !dateOfBirth || !email || !departmentId) {
    res.status(400).json({ success: false, message: 'Student ID, first name, last name, gender, DOB, email, and department are required.' });
    return;
  }

  const database = db.getData();

  const idExists = database.students.some(s => s.studentId.toLowerCase() === studentId.toLowerCase());
  if (idExists) {
    res.status(400).json({ success: false, message: `Student ID ${studentId} is already assigned to another student.` });
    return;
  }

  const emailExists = database.students.some(s => s.email.toLowerCase() === email.toLowerCase());
  if (emailExists) {
    res.status(400).json({ success: false, message: 'A student with this email address is already registered.' });
    return;
  }

  const deptExists = database.departments.some(d => d.id === departmentId);
  if (!deptExists) {
    res.status(400).json({ success: false, message: 'Invalid department Selected.' });
    return;
  }

  if (classId) {
    const classExists = database.classes.some(c => c.id === classId);
    if (!classExists) {
      res.status(400).json({ success: false, message: 'Invalid class cohort Selected.' });
      return;
    }
  }

  const newStudent: Student = {
    id: `stud-${Date.now()}`,
    studentId,
    firstName,
    lastName,
    gender,
    dateOfBirth,
    email,
    phone: phone || '',
    address: address || '',
    departmentId,
    classId: classId || '',
    registrationDate: registrationDate || new Date().toISOString().split('T')[0],
    photo: photo || 'https://images.unsplash.com/photo-1539571696357-5a69c17a67c6?w=300&auto=format&fit=crop&q=80',
    createdAt: new Date().toISOString()
  };

  db.updateData((dbData) => {
    dbData.students.push(newStudent);
  });

  res.status(201).json({ success: true, message: 'Student record added successfully.', student: newStudent });
};

export const updateStudent = (req: Request, res: Response): void => {
  const { id } = req.params;
  const { 
    studentId, 
    firstName, 
    lastName, 
    gender, 
    dateOfBirth, 
    email, 
    phone, 
    address, 
    departmentId, 
    classId, 
    registrationDate, 
    photo 
  } = req.body;

  if (!studentId || !firstName || !lastName || !gender || !dateOfBirth || !email || !departmentId) {
    res.status(400).json({ success: false, message: 'Student ID, name, gender, birth date, email, and department are required.' });
    return;
  }

  const database = db.getData();
  const studentExists = database.students.some(s => s.id === id);
  if (!studentExists) {
    res.status(404).json({ success: false, message: 'Student record not found.' });
    return;
  }

  const idExists = database.students.some(s => s.id !== id && s.studentId.toLowerCase() === studentId.toLowerCase());
  if (idExists) {
    res.status(400).json({ success: false, message: `Student ID ${studentId} is already in use by another student.` });
    return;
  }

  const emailExists = database.students.some(s => s.id !== id && s.email.toLowerCase() === email.toLowerCase());
  if (emailExists) {
    res.status(400).json({ success: false, message: 'This email is already registered.' });
    return;
  }

  const deptExists = database.departments.some(d => d.id === departmentId);
  if (!deptExists) {
    res.status(400).json({ success: false, message: 'Invalid department Selected.' });
    return;
  }

  let updatedStudent: Student | null = null;
  db.updateData((dbData) => {
    const sIndex = dbData.students.findIndex(s => s.id === id);
    if (sIndex !== -1) {
      const existing = dbData.students[sIndex];
      const updated: Student = {
        ...existing,
        studentId,
        firstName,
        lastName,
        gender,
        dateOfBirth,
        email,
        phone: phone || '',
        address: address || '',
        departmentId,
        classId: classId || '',
        registrationDate: registrationDate || existing.registrationDate,
        photo: photo || existing.photo
      };
      dbData.students[sIndex] = updated;
      updatedStudent = updated;
    }
  });

  res.json({ success: true, message: 'Student profile updated successfully.', student: updatedStudent });
};

export const deleteStudent = (req: Request, res: Response): void => {
  const { id } = req.params;

  let exists = false;
  db.updateData((dbData) => {
    const index = dbData.students.findIndex(s => s.id === id);
    if (index !== -1) {
      exists = true;
      dbData.students.splice(index, 1);

      // Cascade remove attendance lists & results too
      dbData.attendance = dbData.attendance.filter(a => a.studentId !== id);
      dbData.results = dbData.results.filter(r => r.studentId !== id);
    }
  });

  if (!exists) {
    res.status(404).json({ success: false, message: 'Student record not found.' });
    return;
  }

  res.json({ success: true, message: 'Student profile and historical records deleted successfully.' });
};
