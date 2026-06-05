import React, { useState, useEffect } from 'react';
import api from '../utils/api';
import { Department } from '../types';
import { 
  Building2, 
  Plus, 
  Edit2, 
  Trash2, 
  Layers, 
  Search, 
  X,
  AlertTriangle 
} from 'lucide-react';

export default function DepartmentView({ adminRole }: { adminRole: boolean }) {
  const [departments, setDepartments] = useState<Department[]>([]);
  const [loading, setLoading] = useState(true);
  const [searchTerm, setSearchTerm] = useState('');
  
  // Modals
  const [formMode, setFormMode] = useState<'add' | 'edit' | null>(null);
  const [selectedDeptId, setSelectedDeptId] = useState<string | null>(null);
  const [deleteConfirm, setDeleteConfirm] = useState<{ id: string; name: string } | null>(null);
  const [errors, setErrors] = useState<Record<string, string>>({});

  // Active form data
  const [formData, setFormData] = useState({
    name: '',
    description: ''
  });

  const fetchDepartments = async () => {
    try {
      setLoading(true);
      const { data } = await api.get('/departments');
      setDepartments(data.departments || []);
    } catch (err) {
      console.error('Error fetching departments list:', err);
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => {
    fetchDepartments();
  }, []);

  const openAddForm = () => {
    setFormData({ name: '', description: '' });
    setErrors({});
    setFormMode('add');
  };

  const openEditForm = (d: Department) => {
    setFormData({ name: d.name, description: d.description });
    setErrors({});
    setSelectedDeptId(d.id);
    setFormMode('edit');
  };

  const validateForm = () => {
    const errs: Record<string, string> = {};
    if (!formData.name.trim()) errs.name = 'Department name is required.';
    setErrors(errs);
    return Object.keys(errs).length === 0;
  };

  const submitForm = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!validateForm()) return;

    try {
      if (formMode === 'add') {
        await api.post('/departments', formData);
      } else if (formMode === 'edit' && selectedDeptId) {
        await api.put(`/departments/${selectedDeptId}`, formData);
      }
      setFormMode(null);
      await fetchDepartments();
    } catch (err: any) {
      setErrors({ apiError: err.response?.data?.message || 'Database transaction error.' });
    }
  };

  const handleDeleteDept = (id: string, name: string) => {
    setDeleteConfirm({ id, name });
  };

  const executeDelete = async (id: string) => {
    try {
      await api.delete(`/departments/${id}`);
      await fetchDepartments();
    } catch (err) {
      console.error('Failed to purge faculty:', err);
    }
  };

  const filtered = departments.filter(d => 
    d.name.toLowerCase().includes(searchTerm.toLowerCase()) ||
    d.description.toLowerCase().includes(searchTerm.toLowerCase())
  );

  return (
    <div className="animate-fade">
      <div className="d-flex flex-column flex-md-row justify-content-between align-items-start align-items-md-center mb-4 gap-3">
        <div>
          <h2 className="fs-3 fw-bold text-dark tracking-tight mb-1">Faculty Deanships / Departments</h2>
          <p className="text-muted text-sm mb-0">Configure primary educational deanships, curricula nodes, and structural divisions.</p>
        </div>
        {adminRole && (
          <button onClick={openAddForm} className="btn btn-primary d-inline-flex align-items-center text-xs fw-semibold">
            <Plus className="me-1.5 w-4 h-4" /> Add Department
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
              placeholder="Search deanships by name or description contents..." 
              className="form-control border-start-0 text-sm"
            />
          </div>
        </div>
      </div>

      {/* Roster display card rows */}
      {loading ? (
        <div className="text-center py-5">
          <div className="spinner-border text-primary spinner-border-sm" role="status"></div>
          <p className="text-muted text-xs mt-2 font-monospace">Retrieving operational divisions...</p>
        </div>
      ) : (
        <div className="row g-4" id="departments-grid">
          {filtered.length > 0 ? (
            filtered.map((d) => (
              <div key={d.id} className="col-12 col-md-6 text-sm" id={`dept-card-${d.id}`}>
                <div className="card border-0 shadow-sm h-100 rounded-3 hover:transform transition duration-300">
                  <div className="card-body p-4 flex flex-col justify-between">
                    <div>
                      <div className="d-flex align-items-center gap-2 mb-2.5">
                        <div className="p-2 bg-blue-50 text-blue-600 rounded">
                          <Building2 className="w-5 h-5" />
                        </div>
                        <h4 className="card-title text-dark fs-5 fw-bold mb-0">{d.name}</h4>
                      </div>
                      <p className="text-muted leading-relaxed line-clamp-3 mb-4">{d.description || 'No description listed.'}</p>
                    </div>

                    <div className="d-flex justify-content-between align-items-center pt-3 border-t">
                      <span className="text-[11px] text-muted font-mono">ID: {d.id}</span>
                      {adminRole && (
                        <div className="btn-group btn-group-sm">
                          <button 
                            onClick={() => openEditForm(d)} 
                            className="btn btn-outline-secondary"
                            id={`edit-dept-btn-${d.id}`}
                          >
                            <Edit2 className="w-3.5 h-3.5" /> Edit
                          </button>
                          <button 
                            onClick={() => handleDeleteDept(d.id, d.name)} 
                            className="btn btn-outline-danger"
                            id={`delete-dept-btn-${d.id}`}
                          >
                            <Trash2 className="w-3.5 h-3.5" /> Delete
                          </button>
                        </div>
                      )}
                    </div>
                  </div>
                </div>
              </div>
            ))
          ) : (
            <div className="col-12">
              <div className="card border-0 shadow-sm p-5 text-center text-muted text-xs font-monospace">
                No matching academic deanships created yet.
              </div>
            </div>
          )}
        </div>
      )}

      {/* Editor Overlay Modal */}
      {formMode && (
        <div className="modal show d-block bg-dark bg-opacity-50" tabIndex={-1}>
          <div className="modal-dialog modal-dialog-centered">
            <div className="modal-content border-0 shadow">
              <div className="modal-header bg-primary text-white py-3">
                <h5 className="modal-title fw-bold text-sm tracking-tight m-0">
                  {formMode === 'add' ? 'Assemble New Faculty Department' : 'Edit Faculty parameters'}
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
                      <label className="form-label text-xs fw-semibold text-muted font-mono mb-1">Department Name *</label>
                      <input 
                        type="text" 
                        required
                        value={formData.name}
                        onChange={(e) => setFormData({ ...formData, name: e.target.value })}
                        className={`form-control text-sm ${errors.name ? 'is-invalid' : ''}`}
                        placeholder="e.g. Department of Mechanical Engineering"
                      />
                      {errors.name && <div className="invalid-feedback text-xs">{errors.name}</div>}
                    </div>

                    {/* Description */}
                    <div className="col-12">
                      <label className="form-label text-xs fw-semibold text-muted font-mono mb-1">Operation Description / Deanship Bounds</label>
                      <textarea 
                        value={formData.description}
                        onChange={(e) => setFormData({ ...formData, description: e.target.value })}
                        rows={4}
                        className="form-control text-sm"
                        placeholder="Detail core focuses and operational parameters..."
                      />
                    </div>
                  </div>
                </div>
                <div className="modal-footer bg-light">
                  <button type="button" onClick={() => setFormMode(null)} className="btn btn-secondary text-xs fw-bold px-3 py-1.5">Cancel</button>
                  <button type="submit" className="btn btn-primary text-xs fw-bold px-3 py-1.5">Save Division</button>
                </div>
              </form>
            </div>
          </div>
        </div>
      )}

      {/* Delete Confirmation Modal */}
      {deleteConfirm && (
        <div className="modal show d-block bg-dark bg-opacity-50" tabIndex={-1} style={{ zIndex: 1060 }}>
          <div className="modal-dialog modal-dialog-centered" style={{ maxWidth: '420px' }}>
            <div className="modal-content border-0 shadow">
              <div className="modal-header bg-danger text-white py-2.5">
                <h5 className="modal-title fw-bold text-xs tracking-wider uppercase font-mono m-0">Confirm Recursive Purge</h5>
                <button type="button" onClick={() => setDeleteConfirm(null)} className="btn-close btn-close-white" aria-label="Close"></button>
              </div>
              <div className="modal-body p-4 text-center text-dark">
                <Trash2 className="w-12 h-12 text-danger mx-auto mb-3 animate-bounce" />
                <h6 className="fw-bold text-dark mb-2">Delete Department Division?</h6>
                <p className="text-secondary text-xs leading-normal mb-3">
                  Are you sure you want to permanently delete department <strong>{deleteConfirm.name}</strong>?
                </p>
                <div className="alert alert-warning text-[11px] text-start border-0 rounded-2 flex gap-2">
                  <AlertTriangle className="w-5 h-5 text-warning shrink-0" />
                  <span>
                    <strong>WARNING:</strong> This is a recursive cascade! It will instantly purge all matching classes, courses, and dissociate all students and teachers mapped to it.
                  </span>
                </div>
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
