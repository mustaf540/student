import React, { useState, useEffect } from 'react';
import api from '../utils/api';
import { Course, Department } from '../types';
import { 
  BookOpen, 
  Plus, 
  Edit2, 
  Trash2, 
  Search, 
  Hash, 
  Clock, 
  X 
} from 'lucide-react';

export default function CourseView({ adminRole }: { adminRole: boolean }) {
  const [courses, setCourses] = useState<Course[]>([]);
  const [departments, setDepartments] = useState<Department[]>([]);
  const [loading, setLoading] = useState(true);
  const [searchTerm, setSearchTerm] = useState('');

  // Modals active state
  const [formMode, setFormMode] = useState<'add' | 'edit' | null>(null);
  const [selectedCourseId, setSelectedCourseId] = useState<string | null>(null);
  const [deleteConfirm, setDeleteConfirm] = useState<{ id: string; name: string } | null>(null);
  const [errors, setErrors] = useState<Record<string, string>>({});

  // Active form state variables
  const [formData, setFormData] = useState({
    code: '',
    name: '',
    creditHours: '4',
    departmentId: ''
  });

  const fetchCourses = async () => {
    try {
      setLoading(true);
      const [courRes, deptRes] = await Promise.all([
        api.get('/courses'),
        api.get('/departments')
      ]);
      setCourses(courRes.data.courses || []);
      setDepartments(deptRes.data.departments || []);
    } catch (err) {
      console.error('Failed loading syllabus registers:', err);
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => {
    fetchCourses();
  }, []);

  const openAddForm = () => {
    setFormData({
      code: '',
      name: '',
      creditHours: '4',
      departmentId: departments[0]?.id || ''
    });
    setErrors({});
    setFormMode('add');
  };

  const openEditForm = (c: Course) => {
    setFormData({
      code: c.code,
      name: c.name,
      creditHours: String(c.creditHours),
      departmentId: c.departmentId
    });
    setErrors({});
    setSelectedCourseId(c.id);
    setFormMode('edit');
  };

  const validateForm = () => {
    const errs: Record<string, string> = {};
    if (!formData.code.trim()) errs.code = 'Course syllabus code is required.';
    if (!formData.name.trim()) errs.name = 'Course verbal name is required.';
    
    const credInt = parseInt(formData.creditHours, 10);
    if (isNaN(credInt) || credInt <= 0 || credInt > 6) {
      errs.creditHours = 'Credit values must fall between 1 and 6 standard hours.';
    }

    if (!formData.departmentId) errs.departmentId = 'Department category mapping is required.';

    setErrors(errs);
    return Object.keys(errs).length === 0;
  };

  const submitForm = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!validateForm()) return;

    try {
      if (formMode === 'add') {
        await api.post('/courses', formData);
      } else if (formMode === 'edit' && selectedCourseId) {
        await api.put(`/courses/${selectedCourseId}`, formData);
      }
      setFormMode(null);
      await fetchCourses();
    } catch (err: any) {
      setErrors({ apiError: err.response?.data?.message || 'Transaction failed in syllabus register.' });
    }
  };

  const handleDeleteCourse = (id: string, name: string) => {
    setDeleteConfirm({ id, name });
  };

  const executeDelete = async (id: string) => {
    try {
      await api.delete(`/courses/${id}`);
      await fetchCourses();
    } catch (err) {
      console.error('Failed removing syllabus curriculum:', err);
    }
  };

  const filtered = courses.filter(c => 
    c.name.toLowerCase().includes(searchTerm.toLowerCase()) ||
    c.code.toLowerCase().includes(searchTerm.toLowerCase()) ||
    c.departmentName?.toLowerCase().includes(searchTerm.toLowerCase())
  );

  return (
    <div className="animate-fade">
      <div className="d-flex flex-column flex-md-row justify-content-between align-items-start align-items-md-center mb-4 gap-3">
        <div>
          <h2 className="fs-3 fw-bold text-dark tracking-tight mb-1">Syllabus Curriculum & Courses</h2>
          <p className="text-muted text-sm mb-0">Configure standard courses, core class credits, and faculty associations.</p>
        </div>
        {adminRole && (
          <button onClick={openAddForm} className="btn btn-primary d-inline-flex align-items-center text-xs fw-semibold">
            <Plus className="me-1.5 w-4 h-4" /> Add Syllabus Course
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
              placeholder="Search syllabus by course code, verbal name, or faculty deanship..." 
              className="form-control border-start-0 text-sm"
            />
          </div>
        </div>
      </div>

      {/* Courses table layout */}
      {loading ? (
        <div className="text-center py-5">
          <div className="spinner-border text-primary spinner-border-sm" role="status"></div>
          <p className="text-muted text-xs mt-2 font-monospace">Retrieving courses catalog...</p>
        </div>
      ) : (
        <div className="card border-0 shadow-sm mb-4">
          <div className="table-responsive">
            <table className="table align-middle table-hover mb-0">
              <thead className="table-light text-muted uppercase text-[10.5px] font-mono">
                <tr>
                  <th scope="col" className="ps-4">Course Code</th>
                  <th scope="col">Syllabus Name</th>
                  <th scope="col">Credit Hours</th>
                  <th scope="col">Faculty / Department Name</th>
                  {adminRole && <th scope="col" className="pe-4 text-end">Syllabus Controls</th>}
                </tr>
              </thead>
              <tbody className="text-sm">
                {filtered.length > 0 ? (
                  filtered.map((c) => (
                    <tr key={c.id}>
                      <td className="ps-4 h-11">
                        <span className="badge bg-dark text-white font-mono text-xs px-2.5 py-1">
                          {c.code}
                        </span>
                      </td>
                      <td className="fw-semibold text-dark">{c.name}</td>
                      <td>
                        <div className="d-flex align-items-center text-secondary gap-1.5 font-mono text-xs">
                          <Clock className="w-3.5 h-3.5 text-muted" /> {c.creditHours} Credits
                        </div>
                      </td>
                      <td>{c.departmentName}</td>
                      {adminRole && (
                        <td className="pe-4 text-end">
                          <div className="btn-group btn-group-sm">
                            <button 
                              onClick={() => openEditForm(c)} 
                              className="btn btn-outline-secondary"
                              id={`edit-course-btn-${c.id}`}
                            >
                              <Edit2 className="w-3.5 h-3.5" />
                            </button>
                            <button 
                              onClick={() => handleDeleteCourse(c.id, c.name)} 
                              className="btn btn-outline-danger"
                              id={`delete-course-btn-${c.id}`}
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
                    <td colSpan={5} className="text-center py-4 text-muted text-xs font-monospace">
                      No matching courses portfolios indexed.
                    </td>
                  </tr>
                )}
              </tbody>
            </table>
          </div>
        </div>
      )}

      {/* Editor Modal Sheet */}
      {formMode && (
        <div className="modal show d-block bg-dark bg-opacity-50" tabIndex={-1}>
          <div className="modal-dialog modal-dialog-centered">
            <div className="modal-content border-0 shadow">
              <div className="modal-header bg-primary text-white py-3">
                <h5 className="modal-title fw-bold text-sm tracking-tight m-0">
                  {formMode === 'add' ? 'Add Class Course Syllabus' : 'Edit syllabus definitions'}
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
                    {/* Code */}
                    <div className="col-12 col-md-6">
                      <label className="form-label text-xs fw-semibold text-muted font-mono mb-1">Course Code *</label>
                      <input 
                        type="text" 
                        required
                        value={formData.code}
                        onChange={(e) => setFormData({ ...formData, code: e.target.value })}
                        className={`form-control text-sm font-mono ${errors.code ? 'is-invalid' : ''}`}
                        placeholder="e.g. ME-201"
                      />
                      {errors.code && <div className="invalid-feedback text-xs">{errors.code}</div>}
                    </div>

                    {/* Credit Hours */}
                    <div className="col-12 col-md-6">
                      <label className="form-label text-xs fw-semibold text-muted font-mono mb-1">Weekly Contact Units *</label>
                      <input 
                        type="number" 
                        required
                        min="1"
                        max="6"
                        value={formData.creditHours}
                        onChange={(e) => setFormData({ ...formData, creditHours: e.target.value })}
                        className={`form-control text-sm font-mono ${errors.creditHours ? 'is-invalid' : ''}`}
                        placeholder="4"
                      />
                      {errors.creditHours && <div className="invalid-feedback text-xs">{errors.creditHours}</div>}
                    </div>

                    {/* Name */}
                    <div className="col-12">
                      <label className="form-label text-xs fw-semibold text-muted font-mono mb-1">Verbal Syllabus Title *</label>
                      <input 
                        type="text" 
                        required
                        value={formData.name}
                        onChange={(e) => setFormData({ ...formData, name: e.target.value })}
                        className={`form-control text-sm ${errors.name ? 'is-invalid' : ''}`}
                        placeholder="Introduction to Fluid Dynamics"
                      />
                      {errors.name && <div className="invalid-feedback text-xs">{errors.name}</div>}
                    </div>

                    {/* Deanship Category */}
                    <div className="col-12">
                      <label className="form-label text-xs fw-semibold text-muted font-mono mb-1">Department faculty alignment *</label>
                      <select 
                        value={formData.departmentId}
                        onChange={(e) => setFormData({ ...formData, departmentId: e.target.value })}
                        className={`form-select text-sm ${errors.departmentId ? 'is-invalid' : ''}`}
                      >
                        <option value="">Choose Division...</option>
                        {departments.map(d => (
                          <option key={d.id} value={d.id}>{d.name}</option>
                        ))}
                      </select>
                      {errors.departmentId && <div className="invalid-feedback text-xs">{errors.departmentId}</div>}
                    </div>
                  </div>
                </div>
                <div className="modal-footer bg-light">
                  <button type="button" onClick={() => setFormMode(null)} className="btn btn-secondary text-xs fw-bold px-3 py-1.5">Cancel</button>
                  <button type="submit" className="btn btn-primary text-xs fw-bold px-3 py-1.5">Save Course</button>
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
                <h6 className="fw-bold text-dark mb-2">Delete Syllabus Course?</h6>
                <p className="text-muted text-xs leading-normal mb-0">
                  Are you sure you want to permanently delete Course Course <strong>{deleteConfirm.name}</strong>? 
                  This deletes matching results and marks entries.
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
