import { Request, Response } from 'express';
import { db } from '../db';
import { Result } from '../../types';

// Helper to calculate Grade and GPA according to dynamic scale in settings
const calculateGradeAndGpa = (marks: number, scale: { A: number; B: number; C: number; D: number; F: number }) => {
  if (marks >= scale.A) return { grade: 'A', gpa: 4.0 };
  if (marks >= scale.B) return { grade: 'B', gpa: 3.0 };
  if (marks >= scale.C) return { grade: 'C', gpa: 2.0 };
  if (marks >= scale.D) return { grade: 'D', gpa: 1.0 };
  return { grade: 'F', gpa: 0.0 };
};

export const getResults = (req: Request, res: Response): void => {
  const database = db.getData();
  const { studentId, courseId, semester } = req.query;

  let filtered = [...database.results];

  if (studentId) {
    filtered = filtered.filter(r => r.studentId === studentId);
  }

  if (courseId) {
    filtered = filtered.filter(r => r.courseId === courseId);
  }

  if (semester) {
    filtered = filtered.filter(r => r.semester === semester);
  }

  // Hydrate results
  const hydrated = filtered.map(r => {
    const student = database.students.find(s => s.id === r.studentId);
    const course = database.courses.find(c => c.id === r.courseId);
    return {
      ...r,
      studentName: student ? `${student.firstName} ${student.lastName}` : 'Unknown Student',
      studentRollNo: student ? student.studentId : 'N/A',
      courseName: course ? course.name : 'Unknown Course',
      courseCode: course ? course.code : 'N/A'
    };
  });

  res.json({ success: true, results: hydrated });
};

export const createResult = (req: Request, res: Response): void => {
  const { studentId, courseId, marks, semester } = req.body;

  if (!studentId || !courseId || marks === undefined || !semester) {
    res.status(400).json({ success: false, message: 'Student ID, course ID, semester, and marks are required.' });
    return;
  }

  const database = db.getData();
  const student = database.students.find(s => s.id === studentId);
  if (!student) {
    res.status(400).json({ success: false, message: 'Student not found.' });
    return;
  }

  const course = database.courses.find(c => c.id === courseId);
  if (!course) {
    res.status(400).json({ success: false, message: 'Course not found.' });
    return;
  }

  const markVal = parseInt(marks, 10);
  if (isNaN(markVal) || markVal < 0 || markVal > 100) {
    res.status(400).json({ success: false, message: 'Marks must be a valid integer between 0 and 100.' });
    return;
  }

  // Check unique grading constraints (one grade score per student per course per semester)
  const isDuplicate = database.results.some(
    r => r.studentId === studentId && r.courseId === courseId && r.semester === semester
  );
  if (isDuplicate) {
    res.status(400).json({ success: false, message: 'This student already has a grade result registered for this course and semester.' });
    return;
  }

  const { grade, gpa } = calculateGradeAndGpa(markVal, database.settings.gradingScale);

  const newResult: Result = {
    id: `res-${Date.now()}`,
    studentId,
    courseId,
    marks: markVal,
    grade,
    gpa,
    semester,
    createdAt: new Date().toISOString()
  };

  db.updateData((dbData) => {
    dbData.results.push(newResult);
  });

  res.status(201).json({ success: true, message: 'Result marks posted successfully.', result: newResult });
};

export const updateResult = (req: Request, res: Response): void => {
  const { id } = req.params;
  const { marks, semester } = req.body;

  if (marks === undefined || !semester) {
    res.status(400).json({ success: false, message: 'Semester and marks value are required.' });
    return;
  }

  const database = db.getData();
  const exists = database.results.find(r => r.id === id);
  if (!exists) {
    res.status(404).json({ success: false, message: 'Result record not found.' });
    return;
  }

  const markVal = parseInt(marks, 10);
  if (isNaN(markVal) || markVal < 0 || markVal > 100) {
    res.status(400).json({ success: false, message: 'Marks must be a valid integer between 0 and 100.' });
    return;
  }

  const { grade, gpa } = calculateGradeAndGpa(markVal, database.settings.gradingScale);

  let updatedResult: Result | null = null;
  db.updateData((dbData) => {
    const resIdx = dbData.results.findIndex(r => r.id === id);
    if (resIdx !== -1) {
      dbData.results[resIdx].marks = markVal;
      dbData.results[resIdx].grade = grade;
      dbData.results[resIdx].gpa = gpa;
      dbData.results[resIdx].semester = semester;
      updatedResult = dbData.results[resIdx];
    }
  });

  res.json({ success: true, message: 'Result marks updated successfully.', result: updatedResult });
};

export const deleteResult = (req: Request, res: Response): void => {
  const { id } = req.params;

  let exists = false;
  db.updateData((dbData) => {
    const index = dbData.results.findIndex(r => r.id === id);
    if (index !== -1) {
      exists = true;
      dbData.results.splice(index, 1);
    }
  });

  if (!exists) {
    res.status(404).json({ success: false, message: 'Result record not found.' });
    return;
  }

  res.json({ success: true, message: 'Result record deleted successfully.' });
};
