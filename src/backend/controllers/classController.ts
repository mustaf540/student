import { Request, Response } from 'express';
import { db } from '../db';
import { Class } from '../../types';

export const getClasses = (req: Request, res: Response): void => {
  const database = db.getData();
  
  // Hydrate with departmentName
  const classesWithDeptName = database.classes.map(c => {
    const dept = database.departments.find(d => d.id === c.departmentId);
    return {
      ...c,
      departmentName: dept ? dept.name : 'Unknown Department'
    };
  });

  res.json({ success: true, classes: classesWithDeptName });
};

export const createClass = (req: Request, res: Response): void => {
  const { name, departmentId, academicYear } = req.body;

  if (!name || !departmentId || !academicYear) {
    res.status(400).json({ success: false, message: 'Class name, department, and academic year are required.' });
    return;
  }

  const database = db.getData();
  const deptExists = database.departments.some(d => d.id === departmentId);
  if (!deptExists) {
    res.status(400).json({ success: false, message: 'Invalid department ID.' });
    return;
  }

  const isDuplicate = database.classes.some(
    c => c.name.toLowerCase() === name.toLowerCase() && c.departmentId === departmentId && c.academicYear === academicYear
  );
  if (isDuplicate) {
    res.status(400).json({ success: false, message: 'This class cohort already exists for this department and year.' });
    return;
  }

  const newClass: Class = {
    id: `class-${Date.now()}`,
    name,
    departmentId,
    academicYear,
    createdAt: new Date().toISOString()
  };

  db.updateData((dbData) => {
    dbData.classes.push(newClass);
  });

  res.status(201).json({ success: true, message: 'Class created successfully.', class: newClass });
};

export const updateClass = (req: Request, res: Response): void => {
  const { id } = req.params;
  const { name, departmentId, academicYear } = req.body;

  if (!name || !departmentId || !academicYear) {
    res.status(400).json({ success: false, message: 'Class name, department, and academic year are required.' });
    return;
  }

  const database = db.getData();
  const classExists = database.classes.some(c => c.id === id);
  if (!classExists) {
    res.status(404).json({ success: false, message: 'Class not found.' });
    return;
  }

  const deptExists = database.departments.some(d => d.id === departmentId);
  if (!deptExists) {
    res.status(400).json({ success: false, message: 'Invalid department ID.' });
    return;
  }

  // Duplicate check
  const duplicate = database.classes.some(
    c => c.id !== id && c.name.toLowerCase() === name.toLowerCase() && c.departmentId === departmentId && c.academicYear === academicYear
  );
  if (duplicate) {
    res.status(400).json({ success: false, message: 'A similar class cohort already exists.' });
    return;
  }

  let updatedClass: Class | null = null;
  db.updateData((dbData) => {
    const cls = dbData.classes.find(c => c.id === id);
    if (cls) {
      cls.name = name;
      cls.departmentId = departmentId;
      cls.academicYear = academicYear;
      updatedClass = cls;
    }
  });

  res.json({ success: true, message: 'Class updated successfully.', class: updatedClass });
};

export const assignStudents = (req: Request, res: Response): void => {
  const { id } = req.params; // class id
  const { studentIds } = req.body; // array of student ids

  if (!Array.isArray(studentIds)) {
    res.status(400).json({ success: false, message: 'studentIds must be an array of strings.' });
    return;
  }

  const database = db.getData();
  const cls = database.classes.find(c => c.id === id);
  if (!cls) {
    res.status(404).json({ success: false, message: 'Class not found.' });
    return;
  }

  db.updateData((dbData) => {
    dbData.students = dbData.students.map(s => {
      if (studentIds.includes(s.id)) {
        // Update departmental alignment as well to match the class's department
        return {
          ...s,
          classId: id,
          departmentId: cls.departmentId
        };
      }
      return s;
    });
  });

  res.json({ success: true, message: `Successfully assigned ${studentIds.length} students to class ${cls.name}.` });
};

export const deleteClass = (req: Request, res: Response): void => {
  const { id } = req.params;

  let exists = false;
  db.updateData((dbData) => {
    const index = dbData.classes.findIndex(c => c.id === id);
    if (index !== -1) {
      exists = true;
      dbData.classes.splice(index, 1);

      // Dissociate students in this class
      dbData.students = dbData.students.map(s => {
        if (s.classId === id) {
          return { ...s, classId: '' }; // Keep department but clear class
        }
        return s;
      });
    }
  });

  if (!exists) {
    res.status(404).json({ success: false, message: 'Class not found.' });
    return;
  }

  res.json({ success: true, message: 'Class deleted successfully and student records updated.' });
};
