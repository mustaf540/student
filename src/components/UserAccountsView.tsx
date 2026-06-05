import React, { useState, useEffect } from 'react';
import api from '../utils/api';
import { User } from '../types';
import { 
  UserPlus, 
  Edit2, 
  Trash2, 
  Shield, 
  UserCheck, 
  Search, 
  AlertCircle, 
  Key, 
  Info, 
  ShieldCheck, 
  Lock, 
  Mail, 
  User as UserIcon,
  PlusCircle,
  XCircle,
  CheckCircle2
} from 'lucide-react';

interface UserAccountsViewProps {
  currentUser: User;
}

export default function UserAccountsView({ currentUser }: UserAccountsViewProps) {
  const [users, setUsers] = useState<User[]>([]);
  const [loading, setLoading] = useState(true);
  const [search, setSearch] = useState('');
  
  // Alert Status
  const [success, setSuccess] = useState<string | null>(null);
  const [error, setError] = useState<string | null>(null);
  const [deleteConfirm, setDeleteConfirm] = useState<{ id: string; name: string } | null>(null);

  // Form Modal/View toggles
  const [showAddForm, setShowAddForm] = useState(false);
  const [editingUser, setEditingUser] = useState<User | null>(null);

  // Core Form Input states
  const [formData, setFormData] = useState({
    username: '',
    email: '',
    password: '',
    name: '',
    role: 'staff' as 'admin' | 'staff'
  });

  const [editFormData, setEditFormData] = useState({
    name: '',
    email: '',
    role: 'staff' as 'admin' | 'staff',
    password: '' // Optional password update
  });

  // Load user database
  const loadUsers = async () => {
    try {
      setLoading(true);
      const { data } = await api.get('/users');
      setUsers(data.users || []);
    } catch (err: any) {
      console.error('Failed to load user directories:', err);
      setError(err.response?.data?.message || 'Access Denied: You must be an Administrator to view and manage user accounts.');
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => {
    loadUsers();
  }, []);

  const handleCreateUser = async (e: React.FormEvent) => {
    e.preventDefault();
    setSuccess(null);
    setError(null);

    if (formData.password.length < 6) {
      setError('Password must be at least 6 characters long.');
      return;
    }

    try {
      const { data } = await api.post('/users', formData);
      setSuccess(data.message || 'User registered successfully!');
      setShowAddForm(false);
      setFormData({
        username: '',
        email: '',
        password: '',
        name: '',
        role: 'staff'
      });
      loadUsers();
      setTimeout(() => setSuccess(null), 3500);
    } catch (err: any) {
      console.error('Failed to create account:', err);
      setError(err.response?.data?.message || 'Failed to register the new user account.');
    }
  };

  const handleStartEdit = (user: User) => {
    setEditingUser(user);
    setEditFormData({
      name: user.name,
      email: user.email,
      role: user.role,
      password: ''
    });
  };

  const handleUpdateUser = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!editingUser) return;
    setSuccess(null);
    setError(null);

    if (editFormData.password && editFormData.password.length < 6) {
      setError('Updating password requires at least 6 characters.');
      return;
    }

    try {
      const { data } = await api.put(`/users/${editingUser.id}`, editFormData);
      setSuccess(data.message || 'User privileges saved successfully.');
      setEditingUser(null);
      loadUsers();
      setTimeout(() => setSuccess(null), 3500);
    } catch (err: any) {
      console.error('Failed saving modification:', err);
      setError(err.response?.data?.message || 'Failed saving modification.');
    }
  };

  const handleDeleteUser = (id: string, name: string) => {
    if (id === currentUser.id) {
      setError('Critical System Lockout Guard: You cannot delete your current active session account.');
      return;
    }

    setDeleteConfirm({ id, name });
  };

  const executeDelete = async (id: string) => {
    try {
      setSuccess(null);
      setError(null);
      const { data } = await api.delete(`/users/${id}`);
      setSuccess(data.message || 'User successfully removed.');
      loadUsers();
      setTimeout(() => setSuccess(null), 3500);
    } catch (err: any) {
      console.error('Failed to eliminate user:', err);
      setError(err.response?.data?.message || 'Failed to remove user.');
    }
  };

  // Filter users
  const filteredUsers = users.filter(u => {
    const term = search.toLowerCase();
    return (
      u.name.toLowerCase().includes(term) ||
      u.username.toLowerCase().includes(term) ||
      u.email.toLowerCase().includes(term) ||
      u.role.toLowerCase().includes(term)
    );
  });

  return (
    <div className="animate-fade" id="user-accounts-module">
      {/* View Header */}
      <div className="d-flex flex-column flex-sm-row justify-content-between align-items-start align-items-sm-center gap-3 mb-4">
        <div>
          <h2 className="fs-3 fw-bold text-dark tracking-tight mb-1">Users & Access Privileges</h2>
          <p className="text-muted text-sm mb-0">
            Configure system administration credentials, register new academic coordinators, and audit active security rules.
          </p>
        </div>
        {currentUser.role === 'admin' && !showAddForm && !editingUser && (
          <button 
            onClick={() => setShowAddForm(true)}
            className="btn btn-primary text-xs font-semibold d-flex align-items-center gap-1.5 px-3 py-2 shadow-sm rounded-3"
          >
            <UserPlus className="w-4 h-4" /> Add Academic User
          </button>
        )}
      </div>

      {/* Warnings & Messages */}
      {success && (
        <div className="alert alert-success d-flex align-items-center mb-4 text-xs font-semibold border-0 rounded-3 shadow-sm">
          <CheckCircle2 className="me-2 text-success w-4.5 h-4.5 shrink-0" />
          <div>{success}</div>
        </div>
      )}

      {error && (
        <div className="alert alert-danger d-flex align-items-center mb-4 text-xs font-semibold border-0 rounded-3 shadow-sm">
          <AlertCircle className="me-2 text-danger w-4.5 h-4.5 shrink-0" />
          <div>{error}</div>
        </div>
      )}

      {/* Primary Row Setup */}
      <div className="row g-4">
        
        {/* Core dynamic workspace depending on Add/Edit form triggers */}
        {(showAddForm || editingUser) ? (
          <div className="col-12 col-lg-8 animate-fade-in-up">
            <div className="card border-0 shadow-sm rounded-4">
              <div className="card-header bg-white border-0 py-3 px-4 d-flex justify-content-between align-items-center">
                <h4 className="card-title text-dark fs-5 fw-extrabold mb-0">
                  {showAddForm ? 'Create New Operational Account' : `Modify User: ${editingUser?.name}`}
                </h4>
                <button 
                  onClick={() => {
                    setShowAddForm(false);
                    setEditingUser(null);
                  }}
                  className="btn btn-light btn-sm text-secondary rounded-circle p-1"
                  aria-label="Close form"
                >
                  <XCircle className="w-5 h-5" />
                </button>
              </div>

              {showAddForm ? (
                /* Add user form */
                <form onSubmit={handleCreateUser}>
                  <div className="card-body px-4 py-3">
                    <div className="row g-3">
                      <div className="col-12 col-md-6">
                        <label className="form-label text-xs fw-semibold text-muted font-mono uppercase mb-1">Full Name *</label>
                        <div className="input-group">
                          <span className="input-group-text bg-light text-muted"><UserIcon className="w-4 h-4" /></span>
                          <input 
                            type="text" 
                            required
                            placeholder="e.g. Professor Sarah Connor"
                            value={formData.name}
                            onChange={e => setFormData({ ...formData, name: e.target.value })}
                            className="form-control text-sm font-semibold"
                          />
                        </div>
                      </div>

                      <div className="col-12 col-md-6">
                        <label className="form-label text-xs fw-semibold text-muted font-mono uppercase mb-1">Unique Username *</label>
                        <input 
                          type="text" 
                          required
                          placeholder="e.g. sconnor"
                          value={formData.username}
                          onChange={e => setFormData({ ...formData, username: e.target.value })}
                          className="form-control text-sm font-mono font-semibold"
                        />
                      </div>

                      <div className="col-12 col-md-6">
                        <label className="form-label text-xs fw-semibold text-muted font-mono uppercase mb-1">Registry Email *</label>
                        <div className="input-group">
                          <span className="input-group-text bg-light text-muted"><Mail className="w-4 h-4" /></span>
                          <input 
                            type="email" 
                            required
                            placeholder="staff@academy.edu"
                            value={formData.email}
                            onChange={e => setFormData({ ...formData, email: e.target.value })}
                            className="form-control text-sm font-semibold"
                          />
                        </div>
                      </div>

                      <div className="col-12 col-md-6">
                        <label className="form-label text-xs fw-semibold text-muted font-mono uppercase mb-1">Initial Access Password *</label>
                        <div className="input-group">
                          <span className="input-group-text bg-light text-muted"><Lock className="w-4 h-4" /></span>
                          <input 
                            type="password" 
                            required
                            placeholder="Min 6 characters"
                            value={formData.password}
                            onChange={e => setFormData({ ...formData, password: e.target.value })}
                            className="form-control text-sm"
                          />
                        </div>
                      </div>

                      <div className="col-12">
                        <label className="form-label text-xs fw-semibold text-muted font-mono uppercase mb-1">Privilege Access Level (Role) *</label>
                        <div className="d-flex gap-3 mt-1">
                          <div className="form-check border p-2.5 rounded-3 flex-1 d-flex gap-2 align-items-center select-none cursor-pointer hover:bg-light transition">
                            <input 
                              type="radio" 
                              id="role-staff" 
                              name="role-radio" 
                              value="staff"
                              checked={formData.role === 'staff'}
                              onChange={() => setFormData({ ...formData, role: 'staff' })}
                              className="form-check-input ms-1"
                            />
                            <label htmlFor="role-staff" className="form-check-label text-xs fw-bold text-dark cursor-pointer flex-1 mb-0">
                              Academic Staff (View, Record Attendance)
                            </label>
                          </div>

                          <div className="form-check border p-2.5 rounded-3 flex-1 d-flex gap-2 align-items-center select-none cursor-pointer hover:bg-light transition">
                            <input 
                              type="radio" 
                              id="role-admin" 
                              name="role-radio" 
                              value="admin"
                              checked={formData.role === 'admin'}
                              onChange={() => setFormData({ ...formData, role: 'admin' })}
                              className="form-check-input ms-1"
                            />
                            <label htmlFor="role-admin" className="form-check-label text-xs fw-bold text-dark cursor-pointer flex-1 mb-0">
                              System Admin (Full Edit Directories & DB Resets)
                            </label>
                          </div>
                        </div>
                      </div>

                    </div>
                  </div>
                  <div className="card-footer bg-light px-4 py-3 text-end border-0 rounded-bottom-4 d-flex gap-2 justify-content-end">
                    <button 
                      type="button" 
                      onClick={() => setShowAddForm(false)} 
                      className="btn btn-secondary text-xs fw-semibold px-4 py-2"
                    >
                      Cancel
                    </button>
                    <button type="submit" className="btn btn-primary text-xs fw-semibold px-4 py-2">
                      Submit & Register User
                    </button>
                  </div>
                </form>
              ) : (
                /* Edit user form */
                <form onSubmit={handleUpdateUser}>
                  <div className="card-body px-4 py-3">
                    <div className="row g-3">
                      <div className="col-12 col-md-6">
                        <label className="form-label text-xs fw-semibold text-muted font-mono uppercase mb-1">Full Name *</label>
                        <div className="input-group">
                          <span className="input-group-text bg-light text-muted"><UserIcon className="w-4 h-4" /></span>
                          <input 
                            type="text" 
                            required
                            value={editFormData.name}
                            onChange={e => setEditFormData({ ...editFormData, name: e.target.value })}
                            className="form-control text-sm font-semibold"
                          />
                        </div>
                      </div>

                      <div className="col-12 col-md-6">
                        <label className="form-label text-xs fw-semibold text-muted font-mono uppercase mb-1">Registry Email *</label>
                        <div className="input-group">
                          <span className="input-group-text bg-light text-muted"><Mail className="w-4 h-4" /></span>
                          <input 
                            type="email" 
                            required
                            value={editFormData.email}
                            onChange={e => setEditFormData({ ...editFormData, email: e.target.value })}
                            className="form-control text-sm font-semibold"
                          />
                        </div>
                      </div>

                      <div className="col-12 col-md-6">
                        <label className="form-label text-xs fw-semibold text-muted font-mono uppercase mb-1">Assign Credentials Level (Role) *</label>
                        <select 
                          className="form-select text-xs font-semibold"
                          value={editFormData.role}
                          onChange={e => setEditFormData({ ...editFormData, role: e.target.value as 'admin' | 'staff' })}
                          disabled={editingUser?.id === currentUser.id} // Don't let yourself demote your admin role
                        >
                          <option value="staff">Academic Staff (Operational, View, Register Attendance)</option>
                          <option value="admin">System Admin (Full Write, Resets & Delete)</option>
                        </select>
                        {editingUser?.id === currentUser.id && (
                          <span className="text-[10px] text-muted font-sans font-medium mt-1 d-block text-warning-emphasis">
                            (You cannot modify your own administrative access scope while active)
                          </span>
                        )}
                      </div>

                      <div className="col-12 col-md-6">
                        <label className="form-label text-xs fw-semibold text-muted font-mono uppercase mb-1">Reset Access Password</label>
                        <div className="input-group">
                          <span className="input-group-text bg-light text-muted"><Key className="w-4 h-4" /></span>
                          <input 
                            type="password" 
                            placeholder="Leave blank to preserve current password"
                            value={editFormData.password}
                            onChange={e => setEditFormData({ ...editFormData, password: e.target.value })}
                            className="form-control text-sm"
                          />
                        </div>
                      </div>
                    </div>
                  </div>
                  <div className="card-footer bg-light px-4 py-3 text-end border-0 rounded-bottom-4 d-flex gap-2 justify-content-end">
                    <button 
                      type="button" 
                      onClick={() => setEditingUser(null)} 
                      className="btn btn-secondary text-xs fw-semibold px-4 py-2"
                    >
                      Cancel
                    </button>
                    <button type="submit" className="btn btn-primary text-xs fw-semibold px-4 py-2">
                      Save Account Changes
                    </button>
                  </div>
                </form>
              )}
            </div>
          </div>
        ) : (
          /* Main listing of users */
          <div className="col-12 col-lg-8 animate-fade-in">
            <div className="card border-0 shadow-sm rounded-4 overflow-hidden">
              <div className="card-header bg-white border-0 pt-4 px-4 pb-1 d-flex flex-column flex-sm-row justify-content-between align-items-start align-items-sm-center gap-2">
                <h4 className="card-title text-dark fs-5 fw-extrabold mb-0 py-1">Authorized Users Directory</h4>
                <div className="input-group py-1" style={{ maxWidth: '280px', width: '100%' }}>
                  <span className="input-group-text bg-light text-muted border-end-0"><Search className="w-4 h-4" /></span>
                  <input 
                    type="text" 
                    placeholder="Search accounts..." 
                    value={search}
                    onChange={e => setSearch(e.target.value)}
                    className="form-control text-xs border-start-0 bg-light"
                  />
                </div>
              </div>

              {loading ? (
                <div className="text-center py-5">
                  <div className="spinner-border text-primary spinner-border-sm" role="status"></div>
                  <p className="text-muted text-xs mt-2 font-monospace">Retrieving user accounts map...</p>
                </div>
              ) : filteredUsers.length === 0 ? (
                <div className="text-center py-5">
                  <div className="text-muted text-lg mb-2">📬</div>
                  <p className="text-muted text-xs mb-0">No active accounts match your search parameters.</p>
                </div>
              ) : (
                <div className="table-responsive border-top mt-3">
                  <table className="table align-middle table-hover mb-0 text-xs">
                    <thead className="table-light text-muted font-mono uppercase text-[9.5px]">
                      <tr>
                        <th scope="col" className="ps-4 py-3">Account Details</th>
                        <th scope="col">Username</th>
                        <th scope="col">Email Address</th>
                        <th scope="col">Privilege Scope</th>
                        <th scope="col" className="pe-4 text-end">Administrative Actions</th>
                      </tr>
                    </thead>
                    <tbody>
                      {filteredUsers.map((user) => {
                        const isSelf = user.id === currentUser.id;
                        return (
                          <tr key={user.id} className={isSelf ? 'table-warning table-opacity-10' : ''}>
                            <td className="ps-4">
                              <div className="d-flex align-items-center gap-2.5 py-1">
                                <div className={`p-2 rounded-circle ${
                                  user.role === 'admin' 
                                    ? 'bg-amber-100 text-amber-700' 
                                    : 'bg-teal-100 text-teal-700'
                                }`}>
                                  <Shield className="w-4 h-4" />
                                </div>
                                <div>
                                  <div className="fw-bold text-dark d-flex align-items-center gap-1.5">
                                    <span>{user.name}</span>
                                    {isSelf && (
                                      <span className="badge bg-primary font-mono text-[9px] px-1.5 py-0.5 fw-bold leading-none">
                                        YOU
                                      </span>
                                    )}
                                  </div>
                                  <div className="text-[10px] text-muted font-mono">
                                    Joined: {new Date(user.createdAt || '').toLocaleDateString(undefined, { year: 'numeric', month: 'short', day: 'numeric' })}
                                  </div>
                                </div>
                              </div>
                            </td>
                            <td className="font-mono font-semibold text-dark">@{user.username}</td>
                            <td className="text-secondary font-semibold">{user.email}</td>
                            <td>
                              <span className={`badge ${
                                user.role === 'admin' 
                                  ? 'bg-amber-100 text-amber-800 border-amber-200' 
                                  : 'bg-teal-100 text-teal-800 border-teal-200'
                              } px-2 py-1 border text-[10.5px] font-sans font-bold uppercase tracking-wider`}>
                                {user.role === 'admin' ? 'Administrator' : 'Staff Member'}
                              </span>
                            </td>
                            <td className="pe-4 text-end">
                              <div className="d-inline-flex gap-1.5">
                                <button 
                                  onClick={() => handleStartEdit(user)}
                                  className="btn btn-outline-secondary p-1.5 rounded-2 hover:bg-secondary d-flex align-items-center justify-content-center"
                                  title="Edit role or details"
                                  disabled={currentUser.role !== 'admin'}
                                >
                                  <Edit2 className="w-3.5 h-3.5" />
                                </button>
                                <button 
                                  onClick={() => handleDeleteUser(user.id, user.name)}
                                  className="btn btn-outline-danger p-1.5 rounded-2 d-flex align-items-center justify-content-center"
                                  title="Permanently remove account"
                                  disabled={currentUser.role !== 'admin' || isSelf}
                                >
                                  <Trash2 className="w-3.5 h-3.5" />
                                </button>
                              </div>
                            </td>
                          </tr>
                        );
                      })}
                    </tbody>
                  </table>
                </div>
              )}
            </div>
          </div>
        )}

        {/* Rules & Privileges Reference Panel */}
        <div className="col-12 col-lg-4">
          
          {/* Rules definitions Card */}
          <div className="card border-0 shadow-sm rounded-4 mb-4">
            <div className="card-header bg-white border-0 pt-4 px-4 pb-2 d-flex align-items-center gap-2">
              <ShieldCheck className="text-primary w-5 h-5 shrink-0" />
              <h4 className="card-title text-dark fs-6 fw-extrabold mb-0 leading-none">Security & Rules Mapping</h4>
            </div>
            
            <div className="card-body px-4 py-3 text-xs space-y-4">
              
              {/* Admin scope description */}
              <div className="border-bottom pb-3">
                <div className="d-flex align-items-center gap-1.5 mb-1.5">
                  <span className="badge bg-amber-100 text-amber-800 border-amber-200 px-2 py-0.5 border font-bold text-[9px] uppercase tracking-wide">
                    ADMIN SCOPE
                  </span>
                  <span className="font-semibold text-dark text-[11px]">System Superuser</span>
                </div>
                <p className="text-muted leading-relaxed mb-0">
                  Full administrative permissions. Admins have complete execution control over:
                </p>
                <ul className="mt-1.5 text-[11px] list-disc list-inside text-secondary space-y-0.5">
                  <li>Registering/Removing academic coordinators</li>
                  <li>Adding/Modifying departments & global courses</li>
                  <li>Drafting classes & distributing registered students</li>
                  <li>Creating final results, GPA reports, and grades</li>
                  <li>Performing destructive database resets & format runs</li>
                </ul>
              </div>

              {/* Staff scope description */}
              <div className="pb-1">
                <div className="d-flex align-items-center gap-1.5 mb-1.5">
                  <span className="badge bg-teal-100 text-teal-800 border-teal-200 px-2 py-0.5 border font-bold text-[9px] uppercase tracking-wide">
                    STAFF SCOPE
                  </span>
                  <span className="font-semibold text-dark text-[11px]">Academic Coordinator</span>
                </div>
                <p className="text-muted leading-relaxed mb-0">
                  Operational and monitoring permissions. Staff can manage day-to-day work such as:
                </p>
                <ul className="mt-1.5 text-[11px] list-disc list-inside text-secondary space-y-0.5">
                  <li>Viewing student, teacher, class, and department charts</li>
                  <li>Taking roll calls and marking daily attendance sheets</li>
                  <li>Monitoring cumulative reports and grade distributions</li>
                </ul>
                <div className="alert alert-warning text-[10.5px] p-2 d-flex align-items-start gap-1.5 mt-3 border-0 rounded-2">
                  <Info className="w-4 h-4 text-warning-emphasis shrink-0 mt-0.5" />
                  <span className="text-warning-emphasis leading-tight font-medium">
                    Staff users are automatically locked out from edits or modifications on Course directories, Student details, Class setups, or creating reports.
                  </span>
                </div>
              </div>

            </div>
          </div>

          {/* Quick info banner */}
          <div className="card border-0 bg-primary text-white shadow-sm rounded-4 overflow-hidden">
            <div className="card-body p-4 position-relative">
              <div className="d-inline-flex bg-white bg-opacity-20 p-2 rounded-3 mb-2">
                <Lock className="text-white w-4 h-4" />
              </div>
              <h5 className="fs-6 fw-bold mb-1.5">JWT Session Policies</h5>
              <p className="text-white text-opacity-80 text-[11px] leading-relaxed mb-0">
                All login coordinates are encapsulated in JSON Web Tokens (algorithms: HS256) expiring after 24 hours. Token values are securely preserved on connection clients and audited on every server route execution.
              </p>
            </div>
          </div>

        </div>
        
      </div>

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
                <h6 className="fw-bold text-dark mb-2">Delete User Account?</h6>
                <p className="text-muted text-xs leading-normal mb-0">
                  Are you sure you want to permanently delete the registrar/staff account <strong>{deleteConfirm.name}</strong>? 
                  They will lose all database access privileges.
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
