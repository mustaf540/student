import { Request, Response } from 'express';
import { db } from '../db';

export const getStudentReports = (req: Request, res: Response): void => {
  const database = db.getData();
  
  const total = database.students.length;
  if (total === 0) {
    res.json({ success: true, report: null });
    return;
  }

  // Gender demographics
  const maleCount = database.students.filter(s => s.gender === 'Male').length;
  const femaleCount = database.students.filter(s => s.gender === 'Female').length;
  const otherCount = database.students.filter(s => s.gender === 'Other').length;

  // Breakdown by department
  const departmentStats = database.departments.map(dept => {
    const studentsInDept = database.students.filter(s => s.departmentId === dept.id);
    return {
      departmentId: dept.id,
      departmentName: dept.name,
      count: studentsInDept.length,
      percentage: total > 0 ? parseFloat((studentsInDept.length / total * 100).toFixed(1)) : 0
    };
  });

  // Breakdown by class
  const classStats = database.classes.map(cls => {
    const studentsInClass = database.students.filter(s => s.classId === cls.id);
    return {
      classId: cls.id,
      className: cls.name,
      count: studentsInClass.length,
    };
  });

  res.json({
    success: true,
    summary: {
      totalStudents: total,
      genderDemographics: {
        male: maleCount,
        female: femaleCount,
        other: otherCount
      },
      departmentDistribution: departmentStats,
      classDistribution: classStats
    }
  });
};

export const getAttendanceReports = (req: Request, res: Response): void => {
  const database = db.getData();
  
  const totalRecords = database.attendance.length;
  if (totalRecords === 0) {
    res.json({ success: true, summary: { overallRate: 100, attendanceRecords: [] } });
    return;
  }

  // Calculate overall rates
  const presentCount = database.attendance.filter(a => a.status === 'Present').length;
  const lateCount = database.attendance.filter(a => a.status === 'Late').length;
  const absentCount = database.attendance.filter(a => a.status === 'Absent').length;

  const overallRate = parseFloat(((presentCount + lateCount * 0.5) / totalRecords * 100).toFixed(1));

  // Attendance by students (find chronic absentees with percentage below 75%)
  const studentWarnings = database.students.map(s => {
    const studentRecords = database.attendance.filter(a => a.studentId === s.id);
    const total = studentRecords.length;
    if (total === 0) return { studentId: s.id, name: `${s.firstName} ${s.lastName}`, rate: 100, total };

    const present = studentRecords.filter(a => a.status === 'Present').length;
    const late = studentRecords.filter(a => a.status === 'Late').length;
    const statusRate = parseFloat(((present + late * 0.5) / total * 100).toFixed(1));

    return {
      studentId: s.id,
      name: `${s.firstName} ${s.lastName}`,
      rollNo: s.studentId,
      rate: statusRate,
      total,
      absent: studentRecords.filter(a => a.status === 'Absent').length
    };
  }).filter(s => s.rate < 85 && s.total > 0);

  // Group by date for line chart reports
  const dateMap: Record<string, { present: number; absent: number; late: number; total: number }> = {};
  database.attendance.forEach(a => {
    if (!dateMap[a.date]) {
      dateMap[a.date] = { present: 0, absent: 0, late: 0, total: 0 };
    }
    dateMap[a.date].total++;
    if (a.status === 'Present') dateMap[a.date].present++;
    if (a.status === 'Late') dateMap[a.date].late++;
    if (a.status === 'Absent') dateMap[a.date].absent++;
  });

  const dailyTrend = Object.keys(dateMap).sort().map(date => {
    const d = dateMap[date];
    return {
      date,
      present: d.present,
      late: d.late,
      absents: d.absent,
      rate: parseFloat(((d.present + d.late * 0.5) / d.total * 100).toFixed(1))
    };
  });

  res.json({
    success: true,
    summary: {
      overallRate,
      presentCount,
      lateCount,
      absentCount,
      studentWarnings,
      dailyTrend
    }
  });
};

export const getResultReports = (req: Request, res: Response): void => {
  const database = db.getData();

  const totalResults = database.results.length;
  if (totalResults === 0) {
    res.json({ success: true, summary: null });
    return;
  }

  // Calculate average marks
  const totalScore = database.results.reduce((sum, r) => sum + r.marks, 0);
  const averageMarks = parseFloat((totalScore / totalResults).toFixed(1));

  // Grade distributions
  const gradeDistribution: Record<string, number> = { A: 0, B: 0, C: 0, D: 0, F: 0 };
  database.results.forEach(r => {
    const g = r.grade || 'F';
    gradeDistribution[g] = (gradeDistribution[g] || 0) + 1;
  });

  // Calculate pass vs fail rate (Pass definition Marks >= 40)
  const passedCount = database.results.filter(r => r.marks >= 40).length;
  const passRate = parseFloat((passedCount / totalResults * 100).toFixed(1));

  // Course average performance ranking
  const coursePerformance = database.courses.map(cour => {
    const courseGrades = database.results.filter(r => r.courseId === cour.id);
    const sum = courseGrades.reduce((s, r) => s + r.marks, 0);
    const avg = courseGrades.length > 0 ? parseFloat((sum / courseGrades.length).toFixed(1)) : 0;
    
    return {
      courseId: cour.id,
      courseName: cour.name,
      courseCode: cour.code,
      averageMarks: avg,
      studentsCount: courseGrades.length
    };
  }).filter(c => c.studentsCount > 0);

  // Top Achievers (top GPAs across the institution)
  const studentGPAs = database.students.map(student => {
    const results = database.results.filter(r => r.studentId === student.id);
    let totalCredits = 0;
    let weightedPoints = 0;

    results.forEach(r => {
      const course = database.courses.find(c => c.id === r.courseId);
      if (course) {
        totalCredits += course.creditHours;
        weightedPoints += r.gpa * course.creditHours;
      }
    });

    const gpa = totalCredits > 0 ? parseFloat((weightedPoints / totalCredits).toFixed(2)) : 0;
    return {
      studentId: student.id,
      name: `${student.firstName} ${student.lastName}`,
      rollNo: student.studentId,
      gpa,
      coursesCount: results.length
    };
  }).filter(ele => ele.coursesCount > 0)
    .sort((a,b) => b.gpa - a.gpa)
    .slice(0, 5); // Take top 5

  res.json({
    success: true,
    summary: {
      averageMarks,
      passRate,
      gradeDistribution,
      coursePerformance,
      topAchievers: studentGPAs
    }
  });
};

export const getDepartmentReports = (req: Request, res: Response): void => {
  const database = db.getData();

  const report = database.departments.map(dept => {
    const students = database.students.filter(s => s.departmentId === dept.id);
    const teachers = database.teachers.filter(t => t.departmentId === dept.id);
    const courses = database.courses.filter(c => c.departmentId === dept.id);
    const classes = database.classes.filter(c => c.departmentId === dept.id);

    // Calculate Average GPA in this department
    const deptStudentIds = students.map(s => s.id);
    const deptGrades = database.results.filter(r => deptStudentIds.includes(r.studentId));
    const averageScore = deptGrades.length > 0 
      ? parseFloat((deptGrades.reduce((sum, r) => sum + r.marks, 0) / deptGrades.length).toFixed(1))
      : 0;

    return {
      departmentId: dept.id,
      departmentName: dept.name,
      studentsCount: students.length,
      teachersCount: teachers.length,
      coursesCount: courses.length,
      classesCount: classes.length,
      averageScore
    };
  });

  res.json({ success: true, departmentReports: report });
};
