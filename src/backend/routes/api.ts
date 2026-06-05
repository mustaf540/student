import { Router, Request, Response } from 'express';
import fs from 'fs';
import path from 'path';
import * as authController from '../controllers/authController';
import * as studentController from '../controllers/studentController';
import * as teacherController from '../controllers/teacherController';
import * as departmentController from '../controllers/departmentController';
import * as courseController from '../controllers/courseController';
import * as classController from '../controllers/classController';
import * as attendanceController from '../controllers/attendanceController';
import * as resultController from '../controllers/resultController';
import * as reportController from '../controllers/reportController';
import * as settingsController from '../controllers/settingsController';
import { authenticateJWT, requireAdmin } from '../auth';

const router = Router();

// ==========================================
// 1. PUBLIC AUTHENTICATION ROUTE
// ==========================================
router.post('/auth/login', authController.login);
router.post('/auth/register', authController.register);
router.post('/auth/forgot-password/request', authController.requestPasswordResetCode);
router.post('/auth/forgot-password/verify', authController.verifyResetAndChangePassword);

// All subsequent routes require JWT authentication
router.use(authenticateJWT);

// ==========================================
// 2. PROTECTED PROFILE / ADMIN SETTINGS ROUTES
// ==========================================
router.get('/auth/profile', authController.getProfile);
router.put('/auth/profile', authController.updateProfile);
router.put('/auth/change-password', authController.changePassword);

// ==========================================
// 3. STUDENT DIRECTORY ROUTES
// ==========================================
router.get('/students', studentController.getStudents);
router.get('/students/:id', studentController.getStudentById);
router.post('/students', requireAdmin, studentController.createStudent);
router.put('/students/:id', requireAdmin, studentController.updateStudent);
router.delete('/students/:id', requireAdmin, studentController.deleteStudent);

// ==========================================
// 4. TEACHERS ROUTES
// ==========================================
router.get('/teachers', teacherController.getTeachers);
router.post('/teachers', requireAdmin, teacherController.createTeacher);
router.put('/teachers/:id', requireAdmin, teacherController.updateTeacher);
router.delete('/teachers/:id', requireAdmin, teacherController.deleteTeacher);

// ==========================================
// 5. DEPARTMENTS ROUTES
// ==========================================
router.get('/departments', departmentController.getDepartments);
router.post('/departments', requireAdmin, departmentController.createDepartment);
router.put('/departments/:id', requireAdmin, departmentController.updateDepartment);
router.delete('/departments/:id', requireAdmin, departmentController.deleteDepartment);

// ==========================================
// 6. COURSES ROUTES
// ==========================================
router.get('/courses', courseController.getCourses);
router.post('/courses', requireAdmin, courseController.createCourse);
router.put('/courses/:id', requireAdmin, courseController.updateCourse);
router.delete('/courses/:id', requireAdmin, courseController.deleteCourse);

// ==========================================
// 7. CLASSES ROUTES
// ==========================================
router.get('/classes', classController.getClasses);
router.post('/classes', requireAdmin, classController.createClass);
router.put('/classes/:id', requireAdmin, classController.updateClass);
router.post('/classes/:id/assign', requireAdmin, classController.assignStudents);
router.delete('/classes/:id', requireAdmin, classController.deleteClass);

// ==========================================
// 8. ATTENDANCE MANAGEMENT ROUTES
// ==========================================
router.get('/attendance', attendanceController.getAttendance);
router.get('/attendance/sheet', attendanceController.getRollCallSheet);
router.post('/attendance', attendanceController.markAttendance);

// ==========================================
// 9. RESULT ACADEMICS ROUTES
// ==========================================
router.get('/results', resultController.getResults);
router.post('/results', requireAdmin, resultController.createResult);
router.put('/results/:id', requireAdmin, resultController.updateResult);
router.delete('/results/:id', requireAdmin, resultController.deleteResult);

// ==========================================
// 10. STATISTICS / REPORTS MODULE ROUTES
// ==========================================
router.get('/reports/students', reportController.getStudentReports);
router.get('/reports/attendance', reportController.getAttendanceReports);
router.get('/reports/results', reportController.getResultReports);
router.get('/reports/departments', reportController.getDepartmentReports);

// ==========================================
// 11. GENERAL ACADEMIC CONFIGURATION ROUTES
// ==========================================
router.get('/settings', settingsController.getSettings);
router.put('/settings', requireAdmin, settingsController.updateSettings);
router.post('/settings/reset', requireAdmin, settingsController.resetDatabase);

// ==========================================
// EXTRA: DATABASE MYSQL SCHEMA DOWNLOAD
// ==========================================
router.get('/schema/sql', (req: Request, res: Response) => {
  const schemaPath = path.join(process.cwd(), 'src', 'data', 'schema.sql');
  const backupSchemaPath = path.join(process.cwd(), 'src', 'backend', 'schema.sql');

  try {
    let sqlContent = '';
    if (fs.existsSync(schemaPath)) {
      sqlContent = fs.readFileSync(schemaPath, 'utf-8');
    } else if (fs.existsSync(backupSchemaPath)) {
      sqlContent = fs.readFileSync(backupSchemaPath, 'utf-8');
    } else {
      res.status(404).json({ success: false, message: 'MySQL Schema SQL file not found.' });
      return;
    }
    res.json({ success: true, schema: sqlContent });
  } catch (err) {
    res.status(500).json({ success: false, message: 'Could not access SQL schema file.' });
  }
});

// ==========================================
// 12. USER MANAGEMENT ROUTES
// ==========================================
router.get('/users', requireAdmin, authController.getUsers);
router.post('/users', requireAdmin, authController.createUser);
router.put('/users/:id', requireAdmin, authController.updateUser);
router.delete('/users/:id', requireAdmin, authController.deleteUser);

export default router;
