import { Request, Response } from 'express';
import { db } from '../db';
import { Course } from '../../types';

export const getCourses = (req: Request, res: Response): void => {
  const database = db.getData();
  
  // Hydrate courses with departmentName
  const hydrated = database.courses.map(c => {
    const dept = database.departments.find(d => d.id === c.departmentId);
    return {
      ...c,
      departmentName: dept ? dept.name : 'Unknown Department'
    };
  });

  res.json({ success: true, courses: hydrated });
};

export const createCourse = (req: Request, res: Response): void => {
  const { code, name, creditHours, departmentId } = req.body;

  if (!code || !name || !creditHours || !departmentId) {
    res.status(400).json({ success: false, message: 'Course code, name, credit hours, and department are required.' });
    return;
  }

  const database = db.getData();

  const codeExists = database.courses.some(c => c.code.toLowerCase() === code.toLowerCase());
  if (codeExists) {
    res.status(400).json({ success: false, message: `Course code ${code} is already registered.` });
    return;
  }

  const deptExists = database.departments.some(d => d.id === departmentId);
  if (!deptExists) {
    res.status(400).json({ success: false, message: 'Invalid department Selected.' });
    return;
  }

  const creditNum = parseInt(creditHours, 10);
  if (isNaN(creditNum) || creditNum <= 0) {
    res.status(400).json({ success: false, message: 'Credit hours must be a valid positive integer.' });
    return;
  }

  const newCourse: Course = {
    id: `course-${Date.now()}`,
    code: code.toUpperCase(),
    name,
    creditHours: creditNum,
    departmentId,
    createdAt: new Date().toISOString()
  };

  db.updateData((dbData) => {
    dbData.courses.push(newCourse);
  });

  res.status(201).json({ success: true, message: 'Course added successfully.', course: newCourse });
};

export const updateCourse = (req: Request, res: Response): void => {
  const { id } = req.params;
  const { code, name, creditHours, departmentId } = req.body;

  if (!code || !name || !creditHours || !departmentId) {
    res.status(400).json({ success: false, message: 'Course code, name, credit hours, and department are required.' });
    return;
  }

  const database = db.getData();
  const courseExists = database.courses.some(c => c.id === id);
  if (!courseExists) {
    res.status(404).json({ success: false, message: 'Course not found.' });
    return;
  }

  const codeExists = database.courses.some(c => c.id !== id && c.code.toLowerCase() === code.toLowerCase());
  if (codeExists) {
    res.status(400).json({ success: false, message: `Course code ${code} is already in use by another course.` });
    return;
  }

  const deptExists = database.departments.some(d => d.id === departmentId);
  if (!deptExists) {
    res.status(400).json({ success: false, message: 'Invalid department Selected.' });
    return;
  }

  const creditNum = parseInt(creditHours, 10);
  if (isNaN(creditNum) || creditNum <= 0) {
    res.status(400).json({ success: false, message: 'Credit hours must be a valid positive integer.' });
    return;
  }

  let updatedCourse: Course | null = null;
  db.updateData((dbData) => {
    const cour = dbData.courses.find(c => c.id === id);
    if (cour) {
      cour.code = code.toUpperCase();
      cour.name = name;
      cour.creditHours = creditNum;
      cour.departmentId = departmentId;
      updatedCourse = cour;
    }
  });

  res.json({ success: true, message: 'Course updated successfully.', course: updatedCourse });
};

export const deleteCourse = (req: Request, res: Response): void => {
  const { id } = req.params;

  let exists = false;
  db.updateData((dbData) => {
    const index = dbData.courses.findIndex(c => c.id === id);
    if (index !== -1) {
      exists = true;
      dbData.courses.splice(index, 1);

      // Cascade remove results associated with this course
      dbData.results = dbData.results.filter(r => r.courseId !== id);
    }
  });

  if (!exists) {
    res.status(404).json({ success: false, message: 'Course not found.' });
    return;
  }

  res.json({ success: true, message: 'Course and related grades deleted successfully.' });
};
