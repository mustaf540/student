-- =========================================================
-- STUDENT MANAGEMENT SYSTEM (SMS) - COMPLETE MYSQL DATABASE SCHEMA
-- Generated for deployment in standard MySQL 8.0+ configurations.
-- =========================================================

-- 1. Create database (Optional setup command)
-- CREATE DATABASE IF NOT EXISTS school_sms_db;
-- USE school_sms_db;

-- 2. Departments Table
CREATE TABLE IF NOT EXISTS departments (
  id VARCHAR(36) NOT NULL,
  name VARCHAR(100) NOT NULL UNIQUE,
  description TEXT,
  created_at TIMESTAMP DEFAULT CURRENT_TIMESTAMP,
  PRIMARY KEY (id)
) ENGINE=InnoDB DEFAULT CHARSET=utf8mb4 COLLATE=utf8mb4_unicode_ci;

-- 3. Classes Table
CREATE TABLE IF NOT EXISTS classes (
  id VARCHAR(36) NOT NULL,
  name VARCHAR(50) NOT NULL,
  department_id VARCHAR(36) NOT NULL,
  academic_year VARCHAR(20) NOT NULL,
  created_at TIMESTAMP DEFAULT CURRENT_TIMESTAMP,
  PRIMARY KEY (id),
  CONSTRAINT fk_class_department FOREIGN KEY (department_id) 
    REFERENCES departments(id) ON DELETE CASCADE
) ENGINE=InnoDB DEFAULT CHARSET=utf8mb4 COLLATE=utf8mb4_unicode_ci;

-- 4. Students Table
CREATE TABLE IF NOT EXISTS students (
  id VARCHAR(36) NOT NULL,
  student_id VARCHAR(50) NOT NULL UNIQUE,
  first_name VARCHAR(50) NOT NULL,
  last_name VARCHAR(50) NOT NULL,
  gender ENUM('Male', 'Female', 'Other') NOT NULL,
  date_of_birth DATE NOT NULL,
  email VARCHAR(100) NOT NULL UNIQUE,
  phone VARCHAR(20) DEFAULT NULL,
  address TEXT DEFAULT NULL,
  department_id VARCHAR(36) NOT NULL,
  class_id VARCHAR(36) DEFAULT NULL,
  registration_date DATE NOT NULL,
  photo TEXT DEFAULT NULL,
  created_at TIMESTAMP DEFAULT CURRENT_TIMESTAMP,
  PRIMARY KEY (id),
  CONSTRAINT fk_student_department FOREIGN KEY (department_id) 
    REFERENCES departments(id) ON DELETE RESTRICT,
  CONSTRAINT fk_student_class FOREIGN KEY (class_id) 
    REFERENCES classes(id) ON DELETE SET NULL
) ENGINE=InnoDB DEFAULT CHARSET=utf8mb4 COLLATE=utf8mb4_unicode_ci;

-- 5. Teachers Table
CREATE TABLE IF NOT EXISTS teachers (
  id VARCHAR(36) NOT NULL,
  teacher_id VARCHAR(50) NOT NULL UNIQUE,
  full_name VARCHAR(100) NOT NULL,
  email VARCHAR(100) NOT NULL UNIQUE,
  phone VARCHAR(20) DEFAULT NULL,
  qualification VARCHAR(100) NOT NULL,
  department_id VARCHAR(36) NOT NULL,
  photo TEXT DEFAULT NULL,
  created_at TIMESTAMP DEFAULT CURRENT_TIMESTAMP,
  PRIMARY KEY (id),
  CONSTRAINT fk_teacher_department FOREIGN KEY (department_id) 
    REFERENCES departments(id) ON DELETE RESTRICT
) ENGINE=InnoDB DEFAULT CHARSET=utf8mb4 COLLATE=utf8mb4_unicode_ci;

-- 6. Courses Table
CREATE TABLE IF NOT EXISTS courses (
  id VARCHAR(36) NOT NULL,
  code VARCHAR(20) NOT NULL UNIQUE,
  name VARCHAR(100) NOT NULL,
  credit_hours INT NOT NULL CHECK (credit_hours > 0),
  department_id VARCHAR(36) NOT NULL,
  created_at TIMESTAMP DEFAULT CURRENT_TIMESTAMP,
  PRIMARY KEY (id),
  CONSTRAINT fk_course_department FOREIGN KEY (department_id) 
    REFERENCES departments(id) ON DELETE CASCADE
) ENGINE=InnoDB DEFAULT CHARSET=utf8mb4 COLLATE=utf8mb4_unicode_ci;

-- 7. Attendance Table
CREATE TABLE IF NOT EXISTS attendance (
  id VARCHAR(36) NOT NULL,
  student_id VARCHAR(36) NOT NULL,
  date DATE NOT NULL,
  status ENUM('Present', 'Absent', 'Late') NOT NULL,
  created_at TIMESTAMP DEFAULT CURRENT_TIMESTAMP,
  PRIMARY KEY (id),
  CONSTRAINT fk_attendance_student FOREIGN KEY (student_id) 
    REFERENCES students(id) ON DELETE CASCADE,
  CONSTRAINT uq_student_date UNIQUE (student_id, date)
) ENGINE=InnoDB DEFAULT CHARSET=utf8mb4 COLLATE=utf8mb4_unicode_ci;

-- 8. Results Table
CREATE TABLE IF NOT EXISTS results (
  id VARCHAR(36) NOT NULL,
  student_id VARCHAR(36) NOT NULL,
  course_id VARCHAR(36) NOT NULL,
  marks INT NOT NULL CHECK (marks >= 0 AND marks <= 100),
  grade VARCHAR(5) NOT NULL,
  gpa DECIMAL(3,2) NOT NULL,
  semester VARCHAR(20) NOT NULL,
  created_at TIMESTAMP DEFAULT CURRENT_TIMESTAMP,
  PRIMARY KEY (id),
  CONSTRAINT fk_result_student FOREIGN KEY (student_id) 
    REFERENCES students(id) ON DELETE CASCADE,
  CONSTRAINT fk_result_course FOREIGN KEY (course_id) 
    REFERENCES courses(id) ON DELETE CASCADE,
  CONSTRAINT uq_student_course_semester UNIQUE (student_id, course_id, semester)
) ENGINE=InnoDB DEFAULT CHARSET=utf8mb4 COLLATE=utf8mb4_unicode_ci;

-- 9. Users (Administration/Staff Accounts) Table
CREATE TABLE IF NOT EXISTS users (
  id VARCHAR(36) NOT NULL,
  username VARCHAR(50) NOT NULL UNIQUE,
  email VARCHAR(100) NOT NULL UNIQUE,
  password VARCHAR(255) NOT NULL,
  name VARCHAR(100) NOT NULL,
  role ENUM('admin', 'staff') NOT NULL DEFAULT 'admin',
  created_at TIMESTAMP DEFAULT CURRENT_TIMESTAMP,
  PRIMARY KEY (id)
) ENGINE=InnoDB DEFAULT CHARSET=utf8mb4 COLLATE=utf8mb4_unicode_ci;

-- 10. Sample indexes for query speed optimizations
CREATE INDEX idx_student_name ON students(first_name, last_name);
CREATE INDEX idx_attendance_date ON attendance(date);
CREATE INDEX idx_result_marks ON results(marks);
