import React, { useState, useEffect } from 'react';
import api from '../utils/api';
import { Result, Student, Course } from '../types';
import { 
  Plus, 
  Search, 
  GraduationCap, 
  Award, 
  Trash2, 
  Edit2, 
  Save, 
  X,
  FileCheck2,
  Calendar
} from 'lucide-react';

export default function ResultView({ adminRole }: { adminRole: boolean }) {
  const [results, setResults] = useState<Result[]>([]);
  const [students, setStudents] = useState<Student[]>([]);
  const [courses, setCourses] = useState<Course[]>([]);
  const [loading, setLoading] = useState(true);
  const [searchTerm, setSearchTerm] = useState('');
  
  // Modals active states
  const [formMode, setFormMode] = useState<'add' | 'edit' | null>(null);
  const [selectedResultId, setSelectedResultId] = useState<string | null>(null);
  const [deleteConfirm, setDeleteConfirm] = useState<{ id: string; name: string } | null>(null);
  const [errors, setErrors] = useState<Record<string, string>>({});

  // Active form state variables
  const [formData, setFormData] = useState({
    studentId: '',
    courseId: '',
    marks: '85',
    semester: 'Spring 2026'
  });

  const fetchAcademicResults = async () => {
    try {
      setLoading(true);
      const [resRes, studRes, courRes] = await Promise.all([
        api.get('/results'),
        api.get('/students'),
        api.get('/courses')
      ]);
      setResults(resRes.data.results || []);
      setStudents(studRes.data.students || []);
      setCourses(courRes.data.courses || []);
    } catch (err) {
      console.error('Failed loading academic grade journals:', err);
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => {
    fetchAcademicResults();
  }, []);

  const openAddForm = () => {
    setFormData({
      studentId: students[0]?.id || '',
      courseId: courses[0]?.id || '',
      marks: '85',
      semester: 'Spring 2026'
    });
    setErrors({});
    setFormMode('add');
  };

  const openEditForm = (r: Result) => {
    setFormData({
      studentId: r.studentId,
      courseId: r.courseId,
      marks: String(r.marks),
      semester: r.semester
    });
    setErrors({});
    setSelectedResultId(r.id);
    setFormMode('edit');
  };

  const validateForm = () => {
    const errs: Record<string, string> = {};
    if (!formData.studentId) errs.studentId = 'Selecting a student is required.';
    if (!formData.courseId) errs.courseId = 'Selecting a course syllabus is required.';
    if (!formData.semester.trim()) errs.semester = 'Semester description (e.g. Spring 2026) is required.';

    const marksNum = parseInt(formData.marks, 10);
    if (isNaN(marksNum) || marksNum < 0 || marksNum > 100) {
      errs.marks = 'Scored marks must fall between an integer value of 0 and 100.';
    }

    setErrors(errs);
    return Object.keys(errs).length === 0;
  };

  const submitForm = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!validateForm()) return;

    try {
      if (formMode === 'add') {
        await api.post('/results', formData);
      } else if (formMode === 'edit' && selectedResultId) {
        await api.put(`/results/${selectedResultId}`, formData);
      }
      setFormMode(null);
      await fetchAcademicResults();
    } catch (err: any) {
      setErrors({ apiError: err.response?.data?.message || 'Database transaction failed.' });
    }
  };

  const handleDeleteResult = (id: string, sname: string, ccode: string) => {
    setDeleteConfirm({ id, name: `grade entry for ${sname} in course ${ccode}` });
  };

  const executeDelete = async (id: string) => {
    try {
      await api.delete(`/results/${id}`);
      await fetchAcademicResults();
    } catch (err) {
      console.error('Error deleting grade score:', err);
    }
  };

  const filtered = results.filter(r => 
    r.studentName?.toLowerCase().includes(searchTerm.toLowerCase()) ||
    r.studentRollNo?.toLowerCase().includes(searchTerm.toLowerCase()) ||
    r.courseName?.toLowerCase().includes(searchTerm.toLowerCase()) ||
    r.courseCode?.toLowerCase().includes(searchTerm.toLowerCase()) ||
    r.grade.toLowerCase() === searchTerm.toLowerCase()
  );

  return (
    <div className="animate-fade">
      <div className="d-flex flex-column flex-md-row justify-content-between align-items-start align-items-md-center mb-4 gap-3">
        <div>
          <h2 className="fs-3 fw-bold text-dark tracking-tight mb-1">Academic Grade Book</h2>
          <p className="text-muted text-sm mb-0">Roster exam marks, calculate individual student GPA ratings, and print academic statements.</p>
        </div>
        {adminRole && (
          <button onClick={openAddForm} className="btn btn-primary d-inline-flex align-items-center text-xs fw-semibold">
            <Plus className="me-1.5 w-4 h-4" /> Post New Academic Score
          </button>
        )}
      </div>

      {/* Grid Controller Search */}
      <div className="card border-0 shadow-sm mb-4">
        <div className="card-body p-3">
          <div className="input-group">
            <span className="input-group-text bg-transparent border-end-0 text-muted">
              <Search className="w-4 h-4" />
            </span>
            <input 
              type="text" 
              value={searchTerm}
              onChange={(e) => setSearchTerm(e.target.value)}
              placeholder="Search grade logs by student name, roll number, course code, or custom grades (e.g. A, F)..." 
              className="form-control border-start-0 text-sm"
            />
          </div>
        </div>
      </div>

      {/* Roster ledger */}
      {loading ? (
        <div className="text-center py-5">
          <div className="spinner-border text-primary spinner-border-sm" role="status"></div>
          <p className="text-muted text-xs mt-2 font-monospace">Retrieving grading matrices...</p>
        </div>
      ) : (
        <div className="card border-0 shadow-sm mb-4">
          <div className="table-responsive">
            <table className="table align-middle table-hover mb-0">
              <thead className="table-light text-muted uppercase text-[10.5px] font-mono">
                <tr>
                  <th scope="col" className="ps-4">Student</th>
                  <th scope="col">Roll Number</th>
                  <th scope="col">Course Title</th>
                  <th scope="col" className="text-center">Score</th>
                  <th scope="col" className="text-center">Grade Score</th>
                  <th scope="col" className="text-center">Earned GPA</th>
                  <th scope="col">Semester</th>
                  {adminRole && <th scope="col" className="pe-4 text-end">Roster Controls</th>}
                </tr>
              </thead>
              <tbody className="text-sm">
                {filtered.length > 0 ? (
                  filtered.map((r) => (
                    <tr key={r.id}>
                      <td className="ps-4 fw-semibold text-dark">{r.studentName}</td>
                      <td className="font-mono text-xs text-secondary">{r.studentRollNo}</td>
                      <td>
                        <div>
                          <span className="badge bg-light text-dark font-mono text-[10px] border me-1.5">{r.courseCode}</span>
                          <span className="fw-medium text-secondary">{r.courseName}</span>
                        </div>
                      </td>
                      <td className="text-center font-mono font-bold text-dark">{r.marks}/100</td>
                      <td className="text-center">
                        <span className={`badge px-2.5 py-1 ${
                          r.grade === 'A' 
                            ? 'bg-success' 
                            : r.grade === 'B' 
                              ? 'bg-primary' 
                              : r.grade === 'F' 
                                ? 'bg-danger text-white' 
                                : 'bg-secondary'
                        } font-mono font-bold text-xs`}>
                          {r.grade}
                        </span>
                      </td>
                      <td className="text-center font-mono font-bold text-blue-600">{r.gpa.toFixed(2)}</td>
                      <td>
                        <span className="text-xs text-muted d-flex align-items-center gap-1">
                          <Calendar className="w-3.5 h-3.5 text-muted" /> {r.semester}
                        </span>
                      </td>
                      {adminRole && (
                        <td className="pe-4 text-end">
                          <div className="btn-group btn-group-sm">
                            <button 
                              onClick={() => openEditForm(r)} 
                              className="btn btn-outline-secondary"
                              id={`edit-result-btn-${r.id}`}
                            >
                              <Edit2 className="w-3.5 h-3.5" />
                            </button>
                            <button 
                              onClick={() => handleDeleteResult(r.id, r.studentName || '', r.courseCode || '')} 
                              className="btn btn-outline-danger"
                              id={`delete-result-btn-${r.id}`}
                            >
                              <Trash2 className="w-3.5 h-3.5" />
                            </button>
                          </div>
                        </td>
                      )}
                    </tr>
                  ))
                ) : (
                  <tr>
                    <td colSpan={8} className="text-center py-4 text-muted text-xs font-monospace">
                      No matching grade transcripts found in archives.
                    </td>
                  </tr>
                )}
              </tbody>
            </table>
          </div>
        </div>
      )}

      {/* Editor Modal Overlay */}
      {formMode && (
        <div className="modal show d-block bg-dark bg-opacity-50" tabIndex={-1}>
          <div className="modal-dialog modal-dialog-centered">
            <div className="modal-content border-0 shadow">
              <div className="modal-header bg-primary text-white py-3">
                <h5 className="modal-title fw-bold text-sm tracking-tight m-0">
                  {formMode === 'add' ? 'Post Academic Grade Markings' : 'Edit academic markings score'}
                </h5>
                <button type="button" onClick={() => setFormMode(null)} className="btn-close btn-close-white" aria-label="Close"></button>
              </div>
              <form onSubmit={submitForm}>
                <div className="modal-body p-4">
                  {errors.apiError && (
                    <div className="alert alert-danger px-3 py-2 text-sm text-xs font-semibold mb-3">
                      {errors.apiError}
                    </div>
                  )}

                  <div className="row g-3">
                    {/* Student Selection */}
                    <div className="col-12">
                      <label className="form-label text-xs fw-semibold text-muted font-mono mb-1">Select Student Dossier *</label>
                      <select 
                        disabled={formMode === 'edit'}
                        value={formData.studentId}
                        onChange={(e) => setFormData({ ...formData, studentId: e.target.value })}
                        className={`form-select text-sm ${errors.studentId ? 'is-invalid' : ''}`}
                      >
                        <option value="">Select Student...</option>
                        {students.map(s => (
                          <option key={s.id} value={s.id}>
                            {s.firstName} {s.lastName} ({s.studentId})
                          </option>
                        ))}
                      </select>
                      {errors.studentId && <div className="invalid-feedback text-xs">{errors.studentId}</div>}
                    </div>

                    {/* Course Selection */}
                    <div className="col-12 col-md-6">
                      <label className="form-label text-xs fw-semibold text-muted font-mono mb-1">Select Syllabus Course *</label>
                      <select 
                        disabled={formMode === 'edit'}
                        value={formData.courseId}
                        onChange={(e) => setFormData({ ...formData, courseId: e.target.value })}
                        className={`form-select text-sm ${errors.courseId ? 'is-invalid' : ''}`}
                      >
                        <option value="">Select Course...</option>
                        {courses.map(c => (
                          <option key={c.id} value={c.id}>
                            {c.code} - {c.name}
                          </option>
                        ))}
                      </select>
                      {errors.courseId && <div className="invalid-feedback text-xs">{errors.courseId}</div>}
                    </div>

                    {/* Marks Scored */}
                    <div className="col-12 col-md-6">
                      <label className="form-label text-xs fw-semibold text-muted font-mono mb-1">Marks Scored (0 - 100) *</label>
                      <input 
                        type="number" 
                        required
                        min="0"
                        max="100"
                        value={formData.marks}
                        onChange={(e) => setFormData({ ...formData, marks: e.target.value })}
                        className={`form-control text-sm font-mono ${errors.marks ? 'is-invalid' : ''}`}
                        placeholder="85"
                      />
                      {errors.marks && <div className="invalid-feedback text-xs">{errors.marks}</div>}
                    </div>

                    {/* Semester Title */}
                    <div className="col-12">
                      <label className="form-label text-xs fw-semibold text-muted font-mono mb-1">Academic Semester *</label>
                      <input 
                        type="text" 
                        required
                        value={formData.semester}
                        onChange={(e) => setFormData({ ...formData, semester: e.target.value })}
                        className={`form-control text-sm ${errors.semester ? 'is-invalid' : ''}`}
                        placeholder="e.g. Spring 2026"
                      />
                      {errors.semester && <div className="invalid-feedback text-xs">{errors.semester}</div>}
                    </div>
                  </div>
                </div>
                <div className="modal-footer bg-light">
                  <button type="button" onClick={() => setFormMode(null)} className="btn btn-secondary text-xs fw-bold px-3 py-1.5">Cancel</button>
                  <button type="submit" className="btn btn-primary text-xs fw-bold px-3 py-1.5">Commit Score</button>
                </div>
              </form>
            </div>
          </div>
        </div>
      )}

      {/* Delete Confirmation Modal */}
      {deleteConfirm && (
        <div className="modal show d-block bg-dark bg-opacity-50" tabIndex={-1} style={{ zIndex: 1060 }}>
          <div className="modal-dialog modal-dialog-centered" style={{ maxWidth: '400px' }}>
            <div className="modal-content border-0 shadow">
              <div className="modal-header bg-danger text-white py-2.5">
                <h5 className="modal-title fw-bold text-xs tracking-wider uppercase font-mono m-0">Confirm Purge</h5>
                <button type="button" onClick={() => setDeleteConfirm(null)} className="btn-close btn-close-white" aria-label="Close"></button>
              </div>
              <div className="modal-body p-4 text-center text-dark">
                <Trash2 className="w-12 h-12 text-danger mx-auto mb-3 animate-bounce" />
                <h6 className="fw-bold text-dark mb-2">Delete Grade Entry?</h6>
                <p className="text-muted text-xs leading-normal mb-0">
                  Are you sure you want to permanently delete the <strong>{deleteConfirm.name}</strong>? 
                  This action is irreversible.
                </p>
              </div>
              <div className="modal-footer bg-light p-2.5 d-flex justify-content-end gap-2">
                <button type="button" onClick={() => setDeleteConfirm(null)} className="btn btn-secondary text-xs fw-semibold px-3 py-1.5">
                  Cancel
                </button>
                <button 
                  type="button" 
                  onClick={async () => {
                    const targetId = deleteConfirm.id;
                    setDeleteConfirm(null);
                    await executeDelete(targetId);
                  }} 
                  className="btn btn-danger text-xs fw-semibold px-3 py-1.5"
                >
                  Confirm Delete
                </button>
              </div>
            </div>
          </div>
        </div>
      )}
    </div>
  );
}
