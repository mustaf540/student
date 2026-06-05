import React, { useState, useEffect } from 'react';
import api from '../utils/api';
import { Class, Department, Student } from '../types';
import { 
  School, 
  Plus, 
  Edit2, 
  Trash2, 
  UserCheck, 
  Search, 
  Calendar, 
  Building2,
  X,
  CheckSquare,
  Square
} from 'lucide-react';

export default function ClassView({ adminRole }: { adminRole: boolean }) {
  const [classes, setClasses] = useState<Class[]>([]);
  const [departments, setDepartments] = useState<Department[]>([]);
  const [students, setStudents] = useState<Student[]>([]);
  const [loading, setLoading] = useState(true);
  const [searchTerm, setSearchTerm] = useState('');

  // Modals active states
  const [formMode, setFormMode] = useState<'add' | 'edit' | null>(null);
  const [selectedClassId, setSelectedClassId] = useState<string | null>(null);
  const [deleteConfirm, setDeleteConfirm] = useState<{ id: string; name: string } | null>(null);
  const [errors, setErrors] = useState<Record<string, string>>({});

  // Assignment Modal States
  const [assignClass, setAssignClass] = useState<Class | null>(null);
  const [checkedStudentIds, setCheckedStudentIds] = useState<string[]>([]);
  const [assignSearch, setAssignSearch] = useState('');

  // Form states variables
  const [formData, setFormData] = useState({
    name: '',
    departmentId: '',
    academicYear: '2025-2026'
  });

  const fetchClassResources = async () => {
    try {
      setLoading(true);
      const [classRes, deptRes, studRes] = await Promise.all([
        api.get('/classes'),
        api.get('/departments'),
        api.get('/students') // Unassigned or general students we can select
      ]);
      setClasses(classRes.data.classes || []);
      setDepartments(deptRes.data.departments || []);
      setStudents(studRes.data.students || []);
    } catch (err) {
      console.error('Error fetching academic classes resources:', err);
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => {
    fetchClassResources();
  }, []);

  const openAddForm = () => {
    setFormData({
      name: '',
      departmentId: departments[0]?.id || '',
      academicYear: '2025-2026'
    });
    setErrors({});
    setFormMode('add');
  };

  const openEditForm = (c: Class) => {
    setFormData({
      name: c.name,
      departmentId: c.departmentId,
      academicYear: c.academicYear
    });
    setErrors({});
    setSelectedClassId(c.id);
    setFormMode('edit');
  };

  const openAssignModal = (cls: Class) => {
    setAssignClass(cls);
    // Find all students currently belonging to this class
    const existingBelongingIds = students
      .filter(s => s.classId === cls.id)
      .map(s => s.id);
    setCheckedStudentIds(existingBelongingIds);
    setAssignSearch('');
  };

  const validateForm = () => {
    const errs: Record<string, string> = {};
    if (!formData.name.trim()) errs.name = 'Class name layout descriptor is required.';
    if (!formData.departmentId) errs.departmentId = 'Department mapping category is required.';
    if (!formData.academicYear.trim()) errs.academicYear = 'Academic year details are required.';
    
    setErrors(errs);
    return Object.keys(errs).length === 0;
  };

  const submitForm = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!validateForm()) return;

    try {
      if (formMode === 'add') {
        await api.post('/classes', formData);
      } else if (formMode === 'edit' && selectedClassId) {
        await api.put(`/classes/${selectedClassId}`, formData);
      }
      setFormMode(null);
      await fetchClassResources();
    } catch (err: any) {
      setErrors({ apiError: err.response?.data?.message || 'Database transaction error.' });
    }
  };

  const submitAssignments = async () => {
    if (!assignClass) return;

    try {
      await api.post(`/classes/${assignClass.id}/assign`, {
        studentIds: checkedStudentIds
      });
      setAssignClass(null);
      await fetchClassResources();
    } catch (err) {
      console.error('Failed submitting registration assignments:', err);
    }
  };

  const handleDeleteClass = (id: string, name: string) => {
    setDeleteConfirm({ id, name });
  };

  const executeDelete = async (id: string) => {
    try {
      await api.delete(`/classes/${id}`);
      await fetchClassResources();
    } catch (err) {
      console.error('Failed to clear cohort list:', err);
    }
  };

  const toggleStudentCheck = (sid: string) => {
    setCheckedStudentIds(curr => {
      if (curr.includes(sid)) {
        return curr.filter(id => id !== sid);
      } else {
        return [...curr, sid];
      }
    });
  };

  const filteredClasses = classes.filter(c => 
    c.name.toLowerCase().includes(searchTerm.toLowerCase()) ||
    c.departmentName?.toLowerCase().includes(searchTerm.toLowerCase()) ||
    c.academicYear.toLowerCase().includes(searchTerm.toLowerCase())
  );

  // Search filtered candidates for registration assignment
  const eligibleStudents = students.filter(s => {
    const term = assignSearch.toLowerCase();
    const fullName = `${s.firstName} ${s.lastName}`.toLowerCase();
    
    // Show students matching search, prioritized by current department
    const matchesSearch = fullName.includes(term) || s.studentId.toLowerCase().includes(term);
    
    // We filter assignable candidates belonging to the same department, or show all if search is entered
    if (!term) {
      return matchesSearch && s.departmentId === assignClass?.departmentId;
    }
    return matchesSearch;
  });

  return (
    <div className="animate-fade">
      <div className="d-flex flex-column flex-md-row justify-content-between align-items-start align-items-md-center mb-4 gap-3">
        <div>
          <h2 className="fs-3 fw-bold text-dark tracking-tight mb-1">Class Cohorts & Classrooms</h2>
          <p className="text-muted text-sm mb-0">Assemble academic class rosters, track year bounds, and batch registry assignments.</p>
        </div>
        {adminRole && (
          <button onClick={openAddForm} className="btn btn-primary d-inline-flex align-items-center text-xs fw-semibold">
            <Plus className="me-1.5 w-4 h-4" /> Create Class Group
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
              placeholder="Search by cohort name, faculty division, or academic year index..." 
              className="form-control border-start-0 text-sm"
            />
          </div>
        </div>
      </div>

      {/* Classes list displayed as clean visual cards */}
      {loading ? (
        <div className="text-center py-5">
          <div className="spinner-border text-primary spinner-border-sm" role="status"></div>
          <p className="text-muted text-xs mt-2 font-monospace">Retrieving operational classes...</p>
        </div>
      ) : (
        <div className="row g-4" id="classes-grid">
          {filteredClasses.length > 0 ? (
            filteredClasses.map((c) => {
              // Count how many students belonging to this class
              const sizeInClass = students.filter(s => s.classId === c.id).length;

              return (
                <div key={c.id} className="col-12 col-md-6 col-lg-4 text-sm" id={`class-card-${c.id}`}>
                  <div className="card border-0 shadow-sm h-100 rounded-3 overflow-hidden">
                    <div className="card-body p-4 flex flex-col justify-between">
                      <div>
                        <div className="d-flex align-items-center justify-content-between mb-3">
                          <span className="badge bg-primary-subtle text-primary border border-primary-subtle px-2 py-0.5 text-[10px] font-mono">
                            {c.academicYear}
                          </span>
                          <span className="text-xs text-muted font-mono fw-bold">
                            {sizeInClass} Students
                          </span>
                        </div>
                        <h4 className="fw-extrabold text-dark m-0 fs-5 mb-1">{c.name}</h4>
                        <span className="text-xs text-muted d-block mb-3.5">{c.departmentName}</span>
                      </div>

                      <div className="border-t pt-3 d-flex justify-content-between align-items-center">
                        {adminRole ? (
                          <div className="btn-group btn-group-sm">
                            <button 
                              onClick={() => openAssignModal(c)} 
                              className="btn btn-primary d-inline-flex align-items-center font-semibold text-[11px]"
                              title="Assign/Unassign students in cohort"
                              id={`assign-btn-${c.id}`}
                            >
                              <UserCheck className="w-3.5 h-3.5 me-1" /> Assign Students
                            </button>
                            <button onClick={() => openEditForm(c)} className="btn btn-outline-secondary" title="Edit Properties" id={`edit-cls-btn-${c.id}`}>
                              <Edit2 className="w-3.5 h-3.5" />
                            </button>
                            <button onClick={() => handleDeleteClass(c.id, c.name)} className="btn btn-outline-danger" title="Purge Cohort" id={`delete-cls-btn-${c.id}`}>
                              <Trash2 className="w-3.5 h-3.5" />
                            </button>
                          </div>
                        ) : (
                          <span className="text-[11px] text-muted font-mono font-bold">Read Only Mode</span>
                        )}
                      </div>
                    </div>
                  </div>
                </div>
              );
            })
          ) : (
            <div className="col-12">
              <div className="card border-0 shadow-sm p-5 text-center text-muted text-xs font-monospace">
                No matching classroom cohorts registered yet.
              </div>
            </div>
          )}
        </div>
      )}

      {/* Class Form Editor Modal Overlay */}
      {formMode && (
        <div className="modal show d-block bg-dark bg-opacity-50" tabIndex={-1}>
          <div className="modal-dialog modal-dialog-centered">
            <div className="modal-content border-0 shadow">
              <div className="modal-header bg-primary text-white py-3">
                <h5 className="modal-title fw-bold text-sm tracking-tight m-0">
                  {formMode === 'add' ? 'Assemble Class Cohort' : 'Edit Cohort settings'}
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
                    {/* Name */}
                    <div className="col-12">
                      <label className="form-label text-xs fw-semibold text-muted font-mono mb-1">Class Cohort Name *</label>
                      <input 
                        type="text" 
                        required
                        value={formData.name}
                        onChange={(e) => setFormData({ ...formData, name: e.target.value })}
                        className={`form-control text-sm ${errors.name ? 'is-invalid' : ''}`}
                        placeholder="e.g. CS-Freshman"
                      />
                      {errors.name && <div className="invalid-feedback text-xs">{errors.name}</div>}
                    </div>

                    {/* Department */}
                    <div className="col-12 col-md-6">
                      <label className="form-label text-xs fw-semibold text-muted font-mono mb-1">Assigned Department Faculty *</label>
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

                    {/* Academic Year */}
                    <div className="col-12 col-md-6">
                      <label className="form-label text-xs fw-semibold text-muted font-mono mb-1">Academic Year Bounds *</label>
                      <input 
                        type="text" 
                        required
                        value={formData.academicYear}
                        onChange={(e) => setFormData({ ...formData, academicYear: e.target.value })}
                        className={`form-control text-sm font-mono ${errors.academicYear ? 'is-invalid' : ''}`}
                        placeholder="e.g. 2025-2026"
                      />
                      {errors.academicYear && <div className="invalid-feedback text-xs">{errors.academicYear}</div>}
                    </div>
                  </div>
                </div>
                <div className="modal-footer bg-light">
                  <button type="button" onClick={() => setFormMode(null)} className="btn btn-secondary text-xs fw-bold px-3 py-1.5">Cancel</button>
                  <button type="submit" className="btn btn-primary text-xs fw-bold px-3 py-1.5">Save Cohort</button>
                </div>
              </form>
            </div>
          </div>
        </div>
      )}

      {/* STUDENT BATCH ASSIGNMENT INTERACTIVE MODAL OVERLAY */}
      {assignClass && (
        <div className="modal show d-block bg-dark bg-opacity-65" tabIndex={-1} style={{ overflowY: 'auto' }}>
          <div className="modal-dialog modal-dialog-centered modal-lg">
            <div className="modal-content border-0 shadow rounded-3">
              <div className="modal-header bg-dark text-white py-3">
                <h5 className="modal-title fw-bold text-sm tracking-tight m-0">
                  Assign Students: {assignClass.name}
                </h5>
                <button type="button" onClick={() => setAssignClass(null)} className="btn-close btn-close-white" aria-label="Close"></button>
              </div>
              <div className="modal-body p-4">
                <p className="text-muted text-xs mb-3">
                  Assign matching student dossiers to this cohort. Matches default to of the same faculty/department (<span className="text-primary fw-bold font-mono">{assignClass.departmentName}</span>).
                </p>

                {/* Search query box */}
                <div className="mb-3">
                  <input 
                    type="text" 
                    value={assignSearch}
                    onChange={(e) => setAssignSearch(e.target.value)}
                    placeholder="Search candidate students by name, card index or email..." 
                    className="form-control text-xs"
                  />
                </div>

                <div className="border rounded-3 p-0 text-sm overflow-hidden" style={{ maxHeight: '280px', overflowY: 'auto' }}>
                  <div className="list-group list-group-flush">
                    {eligibleStudents.length > 0 ? (
                      eligibleStudents.map((stud) => {
                        const isChecked = checkedStudentIds.includes(stud.id);
                        return (
                          <div 
                            key={stud.id} 
                            onClick={() => toggleStudentCheck(stud.id)} 
                            className="list-group-item list-group-item-action d-flex align-items-center justify-content-between py-2.5 px-3 cursor-pointer"
                          >
                            <div className="d-flex align-items-center gap-2.5">
                              {isChecked ? (
                                <CheckSquare className="w-5 h-5 text-primary shrink-0" />
                              ) : (
                                <Square className="w-5 h-5 text-muted shrink-0" />
                              )}
                              <div>
                                <div className="fw-semibold text-dark text-xs">{stud.firstName} {stud.lastName}</div>
                                <span className="text-[10px] text-muted">{stud.studentId} • Current: {stud.className || 'unassigned'}</span>
                              </div>
                            </div>
                            <span className="badge bg-light text-secondary border font-mono text-[9px]">
                              {stud.departmentName}
                            </span>
                          </div>
                        );
                      })
                    ) : (
                      <div className="p-4 text-center text-muted font-monospace text-xs">
                        No assignable students matching search criteria in database.
                      </div>
                    )}
                  </div>
                </div>
              </div>
              <div className="modal-footer bg-light">
                <button type="button" onClick={() => setAssignClass(null)} className="btn btn-secondary text-xs fw-bold px-3 py-1.5">Discard</button>
                <button type="button" onClick={submitAssignments} className="btn btn-primary text-xs fw-bold px-3 py-1.5">Apply Enrolments ({checkedStudentIds.length})</button>
              </div>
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
                <h6 className="fw-bold text-dark mb-2">Delete Cohort Class?</h6>
                <p className="text-muted text-xs leading-normal mb-0">
                  Are you sure you want to permanently delete class cohort <strong>{deleteConfirm.name}</strong>? 
                  Registered students will remain enrolled but revert to unassigned class groupings.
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
