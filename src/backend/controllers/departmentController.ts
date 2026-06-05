import { Request, Response } from 'express';
import { db } from '../db';
import { Department } from '../../types';

export const getDepartments = (req: Request, res: Response): void => {
  const database = db.getData();
  res.json({ success: true, departments: database.departments });
};

export const createDepartment = (req: Request, res: Response): void => {
  const { name, description } = req.body;

  if (!name) {
    res.status(400).json({ success: false, message: 'Department name is required.' });
    return;
  }

  const database = db.getData();
  const exists = database.departments.some(d => d.name.toLowerCase() === name.toLowerCase());

  if (exists) {
    res.status(400).json({ success: false, message: 'A department with this name already exists.' });
    return;
  }

  const newDept: Department = {
    id: `dept-${Date.now()}`,
    name,
    description: description || '',
    createdAt: new Date().toISOString()
  };

  db.updateData((dbData) => {
    dbData.departments.push(newDept);
  });

  res.status(201).json({ success: true, message: 'Department added successfully.', department: newDept });
};

export const updateDepartment = (req: Request, res: Response): void => {
  const { id } = req.params;
  const { name, description } = req.body;

  if (!name) {
    res.status(400).json({ success: false, message: 'Department name is required.' });
    return;
  }

  let updatedDept: Department | null = null;

  db.updateData((dbData) => {
    const dept = dbData.departments.find(d => d.id === id);
    if (dept) {
      // Check duplicate name
      const duplicate = dbData.departments.some(d => d.id !== id && d.name.toLowerCase() === name.toLowerCase());
      if (duplicate) {
        throw new Error('A department with this name already exists.');
      }

      dept.name = name;
      dept.description = description || '';
      updatedDept = dept;
    }
  });

  if (!updatedDept) {
    res.status(404).json({ success: false, message: 'Department not found.' });
    return;
  }

  res.json({ success: true, message: 'Department updated successfully.', department: updatedDept });
};

export const deleteDepartment = (req: Request, res: Response): void => {
  const { id } = req.params;

  let exists = false;
  db.updateData((dbData) => {
    const index = dbData.departments.findIndex(d => d.id === id);
    if (index !== -1) {
      exists = true;
      dbData.departments.splice(index, 1);

      // Cascade deletes or dissociate:
      // Remove classes in this department
      dbData.classes = dbData.classes.filter(c => c.departmentId !== id);

      // Remove courses in this department
      dbData.courses = dbData.courses.filter(cour => cour.departmentId !== id);

      // Dissociate teachers
      dbData.teachers = dbData.teachers.map(t => {
        if (t.departmentId === id) {
          return { ...t, departmentId: '' };
        }
        return t;
      });

      // Dissociate students
      dbData.students = dbData.students.map(s => {
        if (s.departmentId === id) {
          return { ...s, departmentId: '', classId: '' };
        }
        return s;
      });
    }
  });

  if (!exists) {
    res.status(404).json({ success: false, message: 'Department not found.' });
    return;
  }

  res.json({ success: true, message: 'Department and all cascading contents deleted successfully.' });
};
