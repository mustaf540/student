import { Request, Response } from 'express';
import { db } from '../db';
import { Attendance } from '../../types';

export const getAttendance = (req: Request, res: Response): void => {
  const database = db.getData();
  const { date, classId } = req.query;

  let filtered = [...database.attendance];

  if (date) {
    filtered = filtered.filter(a => a.date === date);
  }

  // Hydrate with Student details
  let hydrated = filtered.map(a => {
    const student = database.students.find(s => s.id === a.studentId);
    return {
      ...a,
      studentName: student ? `${student.firstName} ${student.lastName}` : 'Unknown Student',
      studentRollNo: student ? student.studentId : 'N/A',
      classId: student ? student.classId : ''
    };
  });

  if (classId) {
    hydrated = hydrated.filter(h => h.classId === classId);
  }

  res.json({ success: true, attendance: hydrated });
};

export const getRollCallSheet = (req: Request, res: Response): void => {
  const { classId, date } = req.query;

  if (!classId || !date) {
    res.status(400).json({ success: false, message: 'classId and date are required.' });
    return;
  }

  const database = db.getData();
  
  // Get all students in this class
  const classStudents = database.students.filter(s => s.classId === classId);

  // Map each student to their attendance status on this specific date
  const sheet = classStudents.map(student => {
    const record = database.attendance.find(a => a.studentId === student.id && a.date === date);
    return {
      studentId: student.id,
      studentName: `${student.firstName} ${student.lastName}`,
      studentRollNo: student.studentId,
      status: record ? record.status : 'Present' // Default to Present for interactive marking
    };
  });

  res.json({ success: true, sheet });
};

export const markAttendance = (req: Request, res: Response): void => {
  const { records, date } = req.body; // records: Array of { studentId, status }

  if (!records || !Array.isArray(records) || !date) {
    res.status(400).json({ success: false, message: 'Please provide both the marking date and an array of student records.' });
    return;
  }

  db.updateData((dbData) => {
    records.forEach((rec: { studentId: string; status: 'Present' | 'Absent' | 'Late' }) => {
      const { studentId, status } = rec;
      
      // Find existing entry for this student and date
      const existingIdx = dbData.attendance.findIndex(a => a.studentId === studentId && a.date === date);

      if (existingIdx !== -1) {
        dbData.attendance[existingIdx].status = status;
        dbData.attendance[existingIdx].createdAt = new Date().toISOString();
      } else {
        const newRecord: Attendance = {
          id: `att-${Date.now()}-${Math.random().toString(36).substring(2, 7)}`,
          studentId,
          date,
          status,
          createdAt: new Date().toISOString()
        };
        dbData.attendance.push(newRecord);
      }
    });
  });

  res.json({ success: true, message: `Successfully saved ${records.length} attendance marks for ${date}.` });
};
