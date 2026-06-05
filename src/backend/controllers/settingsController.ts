import { Request, Response } from 'express';
import { db } from '../db';
import { AcademicSettings } from '../../types';

export const getSettings = (req: Request, res: Response): void => {
  const database = db.getData();
  res.json({ success: true, settings: database.settings });
};

export const updateSettings = (req: Request, res: Response): void => {
  const { systemName, academicYear, gradingScale, contactEmail } = req.body;

  if (!systemName || !academicYear || !gradingScale || !contactEmail) {
    res.status(400).json({ success: false, message: 'All settings fields (name, academy year, grading scales, contact email) are required.' });
    return;
  }

  // Validate gradingScale is a proper structure
  const { A, B, C, D, F } = gradingScale;
  if (A === undefined || B === undefined || C === undefined || D === undefined || F === undefined) {
    res.status(400).json({ success: false, message: 'Grading scale values for A, B, C, D, F must be fully defined.' });
    return;
  }

  let updatedSettings: AcademicSettings | null = null;
  db.updateData((dbData) => {
    const scales = {
      A: parseInt(A, 10),
      B: parseInt(B, 10),
      C: parseInt(C, 10),
      D: parseInt(D, 10),
      F: parseInt(F, 10)
    };

    dbData.settings = {
      systemName,
      academicYear,
      gradingScale: scales,
      contactEmail
    };
    updatedSettings = dbData.settings;
  });

  res.json({ success: true, message: 'Academic configurations saved successfully.', settings: updatedSettings });
};

export const resetDatabase = (req: Request, res: Response): void => {
  db.updateData((dbData) => {
    // Clear the json file to invoke re-seeding
    console.log('Admin triggered custom system database seed reset.');
  });
  
  // We can force load seed data by deleting the file or writing standard properties
  const fs = require('fs');
  const path = require('path');
  const DB_FILE_PATH = path.join(process.cwd(), 'src', 'data', 'database.json');
  
  try {
    if (fs.existsSync(DB_FILE_PATH)) {
      fs.unlinkSync(DB_FILE_PATH);
    }
    // Reload database to re-seed automatically
    const loaded = db.getData();
    res.json({ success: true, message: 'Database reset to clean factory state, mock samples populated successfully.', settings: loaded.settings });
  } catch (err) {
    res.status(500).json({ success: false, message: `Failed to wipe caches: ${(err as Error).message}` });
  }
};
