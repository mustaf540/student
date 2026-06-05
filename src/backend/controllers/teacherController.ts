import { Request, Response } from 'express';
import { db } from '../db';
import { Teacher } from '../../types';

export const getTeachers = (req: Request, res: Response): void => {
  const database = db.getData();
  
  // Hydrate teachers list with departmentName
  const hydrated = database.teachers.map(t => {
    const dept = database.departments.find(d => d.id === t.departmentId);
    return {
      ...t,
      departmentName: dept ? dept.name : 'Unknown Department'
    };
  });

  res.json({ success: true, teachers: hydrated });
};

export const createTeacher = (req: Request, res: Response): void => {
  const { teacherId, fullName, email, phone, qualification, departmentId, photo } = req.body;

  if (!teacherId || !fullName || !email || !qualification || !departmentId) {
    res.status(400).json({ success: false, message: 'Teacher ID, full name, email, qualification, and department are required.' });
    return;
  }

  const database = db.getData();

  const idExists = database.teachers.some(t => t.teacherId.toLowerCase() === teacherId.toLowerCase());
  if (idExists) {
    res.status(400).json({ success: false, message: `Teacher ID ${teacherId} is already in use by another instructor.` });
    return;
  }

  const emailExists = database.teachers.some(t => t.email.toLowerCase() === email.toLowerCase());
  if (emailExists) {
    res.status(400).json({ success: false, message: 'A teacher with this email address is already registered.' });
    return;
  }

  const deptExists = database.departments.some(d => d.id === departmentId);
  if (!deptExists) {
    res.status(400).json({ success: false, message: 'Invalid department Selected.' });
    return;
  }

  const newTeacher: Teacher = {
    id: `teach-${Date.now()}`,
    teacherId,
    fullName,
    email,
    phone: phone || '',
    qualification,
    departmentId,
    photo: photo || 'https://images.unsplash.com/photo-1544005313-94ddf0286df2?w=300&auto=format&fit=crop&q=80',
    createdAt: new Date().toISOString()
  };

  db.updateData((dbData) => {
    dbData.teachers.push(newTeacher);
  });

  res.status(201).json({ success: true, message: 'Teacher profile created successfully.', teacher: newTeacher });
};

export const updateTeacher = (req: Request, res: Response): void => {
  const { id } = req.params;
  const { teacherId, fullName, email, phone, qualification, departmentId, photo } = req.body;

  if (!teacherId || !fullName || !email || !qualification || !departmentId) {
    res.status(400).json({ success: false, message: 'Teacher ID, full name, email, qualification, and department are required.' });
    return;
  }

  const database = db.getData();
  const teacherExists = database.teachers.some(t => t.id === id);
  if (!teacherExists) {
    res.status(404).json({ success: false, message: 'Teacher profile not found.' });
    return;
  }

  const idExists = database.teachers.some(t => t.id !== id && t.teacherId.toLowerCase() === teacherId.toLowerCase());
  if (idExists) {
    res.status(400).json({ success: false, message: `Teacher ID ${teacherId} is already in use.` });
    return;
  }

  const emailExists = database.teachers.some(t => t.id !== id && t.email.toLowerCase() === email.toLowerCase());
  if (emailExists) {
    res.status(400).json({ success: false, message: 'This email is already in use by another teacher.' });
    return;
  }

  const deptExists = database.departments.some(d => d.id === departmentId);
  if (!deptExists) {
    res.status(400).json({ success: false, message: 'Invalid department Selected.' });
    return;
  }

  let updatedTeacher: Teacher | null = null;
  db.updateData((dbData) => {
    const teach = dbData.teachers.find(t => t.id === id);
    if (teach) {
      teach.teacherId = teacherId;
      teach.fullName = fullName;
      teach.email = email;
      teach.phone = phone || '';
      teach.qualification = qualification;
      teach.departmentId = departmentId;
      if (photo) teach.photo = photo;
      updatedTeacher = teach;
    }
  });

  res.json({ success: true, message: 'Teacher profile updated successfully.', teacher: updatedTeacher });
};

export const deleteTeacher = (req: Request, res: Response): void => {
  const { id } = req.params;

  let exists = false;
  db.updateData((dbData) => {
    const index = dbData.teachers.findIndex(t => t.id === id);
    if (index !== -1) {
      exists = true;
      dbData.teachers.splice(index, 1);
    }
  });

  if (!exists) {
    res.status(404).json({ success: false, message: 'Teacher profile not found.' });
    return;
  }

  res.json({ success: true, message: 'Teacher profile deleted successfully.' });
};
