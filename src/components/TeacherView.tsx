import React, { useState, useEffect } from 'react';
import api from '../utils/api';
import { Teacher, Department } from '../types';
import { 
  Users, 
  Search, 
  Plus, 
  Edit2, 
  Trash2, 
  Phone, 
  Mail, 
  BookOpen, 
  Award,
  X
} from 'lucide-react';

export default function TeacherView({ adminRole }: { adminRole: boolean }) {
  const [teachers, setTeachers] = useState<Teacher[]>([]);
  const [departments, setDepartments] = useState<Department[]>([]);
  const [loading, setLoading] = useState(true);
  const [searchTerm, setSearchTerm] = useState('');
  
  // Modals active states
  const [formMode, setFormMode] = useState<'add' | 'edit' | null>(null);
  const [selectedTeacherId, setSelectedTeacherId] = useState<string | null>(null);
  const [deleteConfirm, setDeleteConfirm] = useState<{ id: string; name: string } | null>(null);
  const [errors, setErrors] = useState<Record<string, string>>({});

  // Active form data
  const [formData, setFormData] = useState({
    teacherId: '',
    fullName: '',
    email: '',
    phone: '',
    qualification: '',
    departmentId: '',
    photo: ''
  });

  useEffect(() => {
    async function loadTeachers() {
      try {
        setLoading(true);
        const [teachRes, deptRes] = await Promise.all([
          api.get('/teachers'),
          api.get('/departments')
        ]);
        setTeachers(teachRes.data.teachers || []);
        setDepartments(deptRes.data.departments || []);
      } catch (err) {
        console.error('Error loading instructors registry dataset:', err);
      } finally {
        setLoading(false);
      }
    }
    loadTeachers();
  }, []);

  const openAddForm = () => {
    setFormData({
      teacherId: `TCH-${Math.floor(100 + Math.random() * 900)}`,
      fullName: '',
      email: '',
      phone: '',
      qualification: 'Ph.D. in Computer Science',
      departmentId: departments[0]?.id || '',
      photo: 'https://images.unsplash.com/photo-1544005313-94ddf0286df2?w=300&auto=format&fit=crop&q=80'
    });
    setErrors({});
    setFormMode('add');
  };

  const openEditForm = (t: Teacher) => {
    setFormData({
      teacherId: t.teacherId,
      fullName: t.fullName,
      email: t.email,
      phone: t.phone || '',
      qualification: t.qualification,
      departmentId: t.departmentId,
      photo: t.photo || ''
    });
    setErrors({});
    setSelectedTeacherId(t.id);
    setFormMode('edit');
  };

  const validateForm = () => {
    const errs: Record<string, string> = {};
    if (!formData.fullName.trim()) errs.fullName = 'Full name is required.';
    if (!formData.teacherId.trim()) errs.teacherId = 'Teacher Registration ID is required.';
    
    const emailPattern = /^[^\s@]+@[^\s@]+\.[^\s@]+$/;
    if (!formData.email.trim()) {
      errs.email = 'Email address is required.';
    } else if (!emailPattern.test(formData.email)) {
      errs.email = 'Provide a valid email format.';
    }

    if (!formData.qualification.trim()) errs.qualification = 'Qualification details are required.';
    if (!formData.departmentId) errs.departmentId = 'Department mapping is required.';

    setErrors(errs);
    return Object.keys(errs).length === 0;
  };

  const submitForm = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!validateForm()) return;

    try {
      if (formMode === 'add') {
        await api.post('/teachers', formData);
      } else if (formMode === 'edit' && selectedTeacherId) {
        await api.put(`/teachers/${selectedTeacherId}`, formData);
      }
      
      setFormMode(null);
      const { data } = await api.get('/teachers');
      setTeachers(data.teachers || []);
    } catch (err: any) {
      setErrors({ apiError: err.response?.data?.message || 'Transaction failed in server.' });
    }
  };

  const handleDeleteTeacher = (id: string, name: string) => {
    setDeleteConfirm({ id, name });
  };

  const executeDelete = async (id: string) => {
    try {
      await api.delete(`/teachers/${id}`);
      const { data } = await api.get('/teachers');
      setTeachers(data.teachers || []);
    } catch (err) {
      console.error('Failed to clear teacher profile:', err);
    }
  };

  const filtered = teachers.filter(t => 
    t.fullName.toLowerCase().includes(searchTerm.toLowerCase()) ||
    t.email.toLowerCase().includes(searchTerm.toLowerCase()) ||
    t.teacherId.toLowerCase().includes(searchTerm.toLowerCase()) ||
    t.qualification.toLowerCase().includes(searchTerm.toLowerCase())
  );

  return (
    <div className="animate-fade">
      <div className="d-flex flex-column flex-md-row justify-content-between align-items-start align-items-md-center mb-4 gap-3">
        <div>
          <h2 className="fs-3 fw-bold text-dark tracking-tight mb-1">Instructor Faculty Registry</h2>
          <p className="text-muted text-sm mb-0">Manage instructor portfolios, core fields, contact addresses and academic credentials.</p>
        </div>
        {adminRole && (
          <button onClick={openAddForm} className="btn btn-primary d-inline-flex align-items-center text-xs fw-semibold">
            <Plus className="me-1.5 w-4 h-4" /> Register New Instructor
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
              placeholder="Search by instructor name, email, qualification or custom ID..." 
              className="form-control border-start-0 text-sm"
            />
          </div>
        </div>
      </div>

      {/* Grid List layout of portfolios */}
      {loading ? (
        <div className="text-center py-5">
          <div className="spinner-border text-primary spinner-border-sm" role="status"></div>
          <p className="text-muted text-xs mt-2 font-monospace">Retrieving instructor datasets...</p>
        </div>
      ) : (
        <div className="row g-4" id="instructors-card-grid">
          {filtered.length > 0 ? (
            filtered.map((t) => (
              <div key={t.id} className="col-12 col-md-6 col-lg-4 col-xl-3" id={`teacher-card-${t.id}`}>
                <div className="card border-0 shadow-sm h-100 rounded-3 overflow-hidden hover:transform transition duration-300">
                  <div className="position-relative text-center bg-light py-4 px-3" style={{ borderBottom: '1px solid #f1f5f9' }}>
                    <img 
                      referrerPolicy="no-referrer"
                      src={t.photo} 
                      alt="Instructor Portfolio" 
                      className="rounded-circle border border-2 shadow-sm object-fit-cover mb-3"
                      width={90}
                      height={90}
                      onError={(e) => {
                        (e.target as HTMLImageElement).src = 'https://images.unsplash.com/photo-1544005313-94ddf0286df2?w=100';
                      }}
                    />
                    <span className="badge bg-dark-subtle text-dark font-mono text-[10px] mb-1 d-block mx-auto max-w-max px-2 py-0.5">
                      {t.teacherId}
                    </span>
                    <h5 className="fw-bold text-dark m-0 fs-6">{t.fullName}</h5>
                    <span className="text-[11px] text-primary font-medium">{t.departmentName}</span>
                  </div>

                  <div className="card-body p-3.5 text-xs text-muted">
                    <div className="d-flex align-items-center mb-1.5 gap-2">
                      <Award className="w-3.5 h-3.5 text-secondary shrink-0" />
                      <span className="text-dark font-semibold text-[11px] truncate" title={t.qualification}>{t.qualification}</span>
                    </div>
                    <div className="d-flex align-items-center mb-1.5 gap-2">
                      <Mail className="w-3.5 h-3.5 text-secondary shrink-0" />
                      <span className="truncate">{t.email}</span>
                    </div>
                    <div className="d-flex align-items-center gap-2">
                      <Phone className="w-3.5 h-3.5 text-secondary shrink-0" />
                      <span>{t.phone || 'No phone registered'}</span>
                    </div>
                  </div>

                  {adminRole && (
                    <div className="card-footer bg-light border-0 py-2.5 px-3.5 d-flex justify-content-end gap-2">
                      <button 
                        onClick={() => openEditForm(t)} 
                        className="btn btn-outline-secondary btn-sm font-semibold text-[11.5px] px-2.5 py-1"
                        id={`edit-teach-btn-${t.id}`}
                      >
                        <Edit2 className="w-3 h-3 me-1" /> Edit
                      </button>
                      <button 
                        onClick={() => handleDeleteTeacher(t.id, t.fullName)} 
                        className="btn btn-outline-danger btn-sm font-semibold text-[11.5px] px-2.5 py-1"
                        id={`delete-teach-btn-${t.id}`}
                      >
                        <Trash2 className="w-3 h-3 me-1" /> Delete
                      </button>
                    </div>
                  )}
                </div>
              </div>
            ))
          ) : (
            <div className="col-12">
              <div className="card border-0 shadow-sm p-5 text-center text-muted text-xs font-monospace">
                No matching instructors portfolios indexed in database.
              </div>
            </div>
          )}
        </div>
      )}

      {/* Editor Modal Sheet */}
      {formMode && (
        <div className="modal show d-block bg-dark bg-opacity-50" tabIndex={-1}>
          <div className="modal-dialog modal-dialog-centered">
            <div className="modal-content border-0 shadow">
              <div className="modal-header bg-primary text-white py-3">
                <h5 className="modal-title fw-bold text-sm tracking-tight m-0">
                  {formMode === 'add' ? 'Register New Instructor' : 'Edit portfolio details'}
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
                    {/* Full Name */}
                    <div className="col-12">
                      <label className="form-label text-xs fw-semibold text-muted font-mono mb-1">Full Name *</label>
                      <input 
                        type="text" 
                        required
                        value={formData.fullName}
                        onChange={(e) => setFormData({ ...formData, fullName: e.target.value })}
                        className={`form-control text-sm ${errors.fullName ? 'is-invalid' : ''}`}
                        placeholder="Dr. Isaac Newton"
                      />
                      {errors.fullName && <div className="invalid-feedback text-xs">{errors.fullName}</div>}
                    </div>

                    {/* Teacher ID */}
                    <div className="col-12 col-md-6">
                      <label className="form-label text-xs fw-semibold text-muted font-mono mb-1">Registration ID *</label>
                      <input 
                        type="text" 
                        required
                        value={formData.teacherId}
                        onChange={(e) => setFormData({ ...formData, teacherId: e.target.value })}
                        className={`form-control text-sm font-mono ${errors.teacherId ? 'is-invalid' : ''}`}
                        placeholder="e.g. TCH-001"
                      />
                      {errors.teacherId && <div className="invalid-feedback text-xs">{errors.teacherId}</div>}
                    </div>

                    {/* Email */}
                    <div className="col-12 col-md-6">
                      <label className="form-label text-xs fw-semibold text-muted font-mono mb-1">Academic Email *</label>
                      <input 
                        type="email" 
                        required
                        value={formData.email}
                        onChange={(e) => setFormData({ ...formData, email: e.target.value })}
                        className={`form-control text-sm ${errors.email ? 'is-invalid' : ''}`}
                        placeholder="i.newton@academy.edu"
                      />
                      {errors.email && <div className="invalid-feedback text-xs">{errors.email}</div>}
                    </div>

                    {/* Contact Phone */}
                    <div className="col-12 col-md-6">
                      <label className="form-label text-xs fw-semibold text-muted font-mono mb-1">Phone Number</label>
                      <input 
                        type="text" 
                        value={formData.phone}
                        onChange={(e) => setFormData({ ...formData, phone: e.target.value })}
                        className="form-control text-sm"
                        placeholder="+1 (555) 123-4567"
                      />
                    </div>

                    {/* Department */}
                    <div className="col-12 col-md-6">
                      <label className="form-label text-xs fw-semibold text-muted font-mono mb-1">Primary Department *</label>
                      <select 
                        value={formData.departmentId}
                        onChange={(e) => setFormData({ ...formData, departmentId: e.target.value })}
                        className={`form-select text-sm ${errors.departmentId ? 'is-invalid' : ''}`}
                      >
                        <option value="">Select Faculty...</option>
                        {departments.map(d => (
                          <option key={d.id} value={d.id}>{d.name}</option>
                        ))}
                      </select>
                      {errors.departmentId && <div className="invalid-feedback text-xs">{errors.departmentId}</div>}
                    </div>

                    {/* Qualifications */}
                    <div className="col-12">
                      <label className="form-label text-xs fw-semibold text-muted font-mono mb-1">Academic Qualification / Degrees *</label>
                      <input 
                        type="text" 
                        required
                        value={formData.qualification}
                        onChange={(e) => setFormData({ ...formData, qualification: e.target.value })}
                        className={`form-control text-sm ${errors.qualification ? 'is-invalid' : ''}`}
                        placeholder="Dr. of Science in Electromagnetism, Ph.D."
                      />
                      {errors.qualification && <div className="invalid-feedback text-xs">{errors.qualification}</div>}
                    </div>

                    {/* Photo */}
                    <div className="col-12">
                      <label className="form-label text-xs fw-semibold text-muted font-mono mb-1">Profile Photo URL</label>
                      <input 
                        type="text" 
                        value={formData.photo}
                        onChange={(e) => setFormData({ ...formData, photo: e.target.value })}
                        className="form-control text-sm"
                        placeholder="https://images.unsplash.com/photo-..."
                      />
                    </div>
                  </div>
                </div>
                <div className="modal-footer bg-light">
                  <button type="button" onClick={() => setFormMode(null)} className="btn btn-secondary text-xs fw-bold px-3 py-1.5">Cancel</button>
                  <button type="submit" className="btn btn-primary text-xs fw-bold px-3 py-1.5">Save Portfolio</button>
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
                <h6 className="fw-bold text-dark mb-2">Delete Academic Record?</h6>
                <p className="text-muted text-xs leading-normal mb-0">
                  Are you sure you want to permanently delete instructor profile for <strong>{deleteConfirm.name}</strong>?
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
