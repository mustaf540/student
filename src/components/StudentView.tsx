import React, { useState, useEffect } from 'react';
import api from '../utils/api';
import { Student, Department, Class } from '../types';
import { 
  Search, 
  Filter, 
  Plus, 
  Edit2, 
  Trash2, 
  Eye, 
  ChevronLeft, 
  ChevronRight, 
  UserPlus, 
  GraduationCap, 
  Phone, 
  Mail, 
  MapPin, 
  Calendar,
  X,
  AlertCircle
} from 'lucide-react';

export default function StudentView({ adminRole }: { adminRole: boolean }) {
  // Roster States
  const [students, setStudents] = useState<Student[]>([]);
  const [departments, setDepartments] = useState<Department[]>([]);
  const [classes, setClasses] = useState<Class[]>([]);
  const [loading, setLoading] = useState(true);

  // Search & Filter state variables
  const [searchTerm, setSearchTerm] = useState('');
  const [deptFilter, setDeptFilter] = useState('');
  const [classFilter, setClassFilter] = useState('');
  const [genderFilter, setGenderFilter] = useState('');
  
  // Pagination
  const [currentPage, setCurrentPage] = useState(1);
  const itemsPerPage = 8;

  // Selected details profiles state
  const [profileId, setProfileId] = useState<string | null>(null);
  const [profileData, setProfileData] = useState<any>(null);
  const [loadingProfile, setLoadingProfile] = useState(false);

  // Form Modals Active state: 'add' | 'edit' | null
  const [formMode, setFormMode] = useState<'add' | 'edit' | null>(null);
  const [selectedStudentId, setSelectedStudentId] = useState<string | null>(null);
  const [deleteConfirm, setDeleteConfirm] = useState<{ id: string; name: string } | null>(null);
  const [errors, setErrors] = useState<Record<string, string>>({});

  // Active student Form States
  const [formData, setFormData] = useState({
    studentId: '',
    firstName: '',
    lastName: '',
    gender: 'Male' as Student['gender'],
    dateOfBirth: '',
    email: '',
    phone: '',
    address: '',
    departmentId: '',
    classId: '',
    registrationDate: '',
    photo: ''
  });

  // Fetch initial rosters
  useEffect(() => {
    async function loadResources() {
      try {
        setLoading(true);
        const [deptRes, classRes] = await Promise.all([
          api.get('/departments'),
          api.get('/classes')
        ]);
        setDepartments(deptRes.data.departments || []);
        setClasses(classRes.data.classes || []);
        
        await fetchStudentsData();
      } catch (err) {
        console.error('Failed loading resources in directory:', err);
      } finally {
        setLoading(false);
      }
    }
    loadResources();
  }, []);

  // Fetch students based on filters (triggered dynamically or on operations)
  const fetchStudentsData = async () => {
    try {
      const { data } = await api.get('/students', {
        params: {
          search: searchTerm,
          departmentId: deptFilter,
          classId: classFilter,
          gender: genderFilter
        }
      });
      setStudents(data.students || []);
      setCurrentPage(1); // Reset page to 1
    } catch (err) {
      console.error('Error querying students list:', err);
    }
  };

  // Re-run student query whenever searches/filters shift
  useEffect(() => {
    const delayDebounceFn = setTimeout(() => {
      fetchStudentsData();
    }, 300); // 300ms debounce
    return () => clearTimeout(delayDebounceFn);
  }, [searchTerm, deptFilter, classFilter, genderFilter]);

  // Load complete profile information
  const loadProfile = async (id: string) => {
    try {
      setLoadingProfile(true);
      setProfileId(id);
      const { data } = await api.get(`/students/${id}`);
      setProfileData(data);
    } catch (err) {
      console.error('Failed loading full student profiles:', err);
      setProfileId(null);
    } finally {
      setLoadingProfile(false);
    }
  };

  // Close profile modal
  const closeProfile = () => {
    setProfileId(null);
    setProfileData(null);
  };

  // Form operations
  const openAddForm = () => {
    const today = new Date().toISOString().split('T')[0];
    setFormData({
      studentId: `STU-2026-${Math.floor(100 + Math.random() * 900)}`,
      firstName: '',
      lastName: '',
      gender: 'Male',
      dateOfBirth: '2005-01-01',
      email: '',
      phone: '',
      address: '',
      departmentId: departments[0]?.id || '',
      classId: classes[0]?.id || '',
      registrationDate: today,
      photo: 'https://images.unsplash.com/photo-1539571696357-5a69c17a67c6?w=300&auto=format&fit=crop&q=80'
    });
    setErrors({});
    setFormMode('add');
  };

  const openEditForm = (student: Student) => {
    setFormData({
      studentId: student.studentId,
      firstName: student.firstName,
      lastName: student.lastName,
      gender: student.gender,
      dateOfBirth: student.dateOfBirth,
      email: student.email,
      phone: student.phone,
      address: student.address,
      departmentId: student.departmentId,
      classId: student.classId,
      registrationDate: student.registrationDate,
      photo: student.photo || ''
    });
    setErrors({});
    setSelectedStudentId(student.id);
    setFormMode('edit');
  };

  const validateForm = () => {
    const newErrors: Record<string, string> = {};
    if (!formData.firstName.trim()) newErrors.firstName = 'First name is required.';
    if (!formData.lastName.trim()) newErrors.lastName = 'Last name is required.';
    if (!formData.studentId.trim()) newErrors.studentId = 'Roster/Student ID is required.';
    
    const emailPattern = /^[^\s@]+@[^\s@]+\.[^\s@]+$/;
    if (!formData.email.trim()) {
      newErrors.email = 'Email address is required.';
    } else if (!emailPattern.test(formData.email)) {
      newErrors.email = 'Please provide a valid email format.';
    }

    if (!formData.departmentId) newErrors.departmentId = 'Department selection is required.';

    setErrors(newErrors);
    return Object.keys(newErrors).length === 0;
  };

  const submitForm = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!validateForm()) return;

    try {
      if (formMode === 'add') {
        await api.post('/students', formData);
      } else if (formMode === 'edit' && selectedStudentId) {
        await api.put(`/students/${selectedStudentId}`, formData);
      }
      setFormMode(null);
      await fetchStudentsData();
    } catch (err: any) {
      const backendMessage = err.response?.data?.message || 'Transaction failed in registry database.';
      setErrors({ apiError: backendMessage });
    }
  };

  const handleDeleteStudent = (id: string, name: string) => {
    setDeleteConfirm({ id, name });
  };

  const executeDelete = async (id: string) => {
    try {
      await api.delete(`/students/${id}`);
      await fetchStudentsData();
    } catch (err) {
      console.error('Failed to remove student:', err);
    }
  };

  // Pagination bounds math
  const indexOfLastItem = currentPage * itemsPerPage;
  const indexOfFirstItem = indexOfLastItem - itemsPerPage;
  const currentStudents = students.slice(indexOfFirstItem, indexOfLastItem);
  const totalPages = Math.max(1, Math.ceil(students.length / itemsPerPage));

  return (
    <div className="animate-fade">
      <div className="d-flex flex-column flex-md-row justify-content-between align-items-start align-items-md-center mb-4 gap-3">
        <div>
          <h2 className="fs-3 fw-bold text-dark tracking-tight mb-1">Student Directory</h2>
          <p className="text-muted text-sm mb-0">Search, filter, enroll and update profiles of institutional students.</p>
        </div>
        {adminRole && (
          <button onClick={openAddForm} className="btn btn-primary d-inline-flex align-items-center text-xs fw-semibold">
            <UserPlus className="me-1.5 w-4 h-4" /> Enroll New Student
          </button>
        )}
      </div>

      {/* Grid Controller Toolbar (Filters & Search) */}
      <div className="card border-0 shadow-sm mb-4">
        <div className="card-body p-3">
          <div className="row g-3">
            {/* Search */}
            <div className="col-12 col-md-4">
              <div className="input-group">
                <span className="input-group-text bg-transparent border-end-0 text-muted">
                  <Search className="w-4 h-4" />
                </span>
                <input 
                  type="text" 
                  value={searchTerm}
                  onChange={(e) => setSearchTerm(e.target.value)}
                  placeholder="Query names, email, ID..." 
                  className="form-control border-start-0 text-sm"
                />
              </div>
            </div>

            {/* Department */}
            <div className="col-6 col-md-3">
              <select 
                value={deptFilter}
                onChange={(e) => setDeptFilter(e.target.value)}
                className="form-select text-sm"
              >
                <option value="">All Departments</option>
                {departments.map(d => (
                  <option key={d.id} value={d.id}>{d.name}</option>
                ))}
              </select>
            </div>

            {/* Class Cohort */}
            <div className="col-6 col-md-3">
              <select 
                value={classFilter}
                onChange={(e) => setClassFilter(e.target.value)}
                className="form-select text-sm"
              >
                <option value="">All Classes</option>
                {classes.map(c => (
                  <option key={c.id} value={c.id}>{c.name}</option>
                ))}
              </select>
            </div>

            {/* Gender */}
            <div className="col-12 col-md-2">
              <select 
                value={genderFilter}
                onChange={(e) => setGenderFilter(e.target.value)}
                className="form-select text-sm"
              >
                <option value="">All Genders</option>
                <option value="Male">Male</option>
                <option value="Female">Female</option>
              
              </select>
            </div>
          </div>
        </div>
      </div>

      {/* Students Directory Table */}
      {loading ? (
        <div className="text-center py-5">
          <div className="spinner-border text-primary spinner-border-sm" role="status"></div>
          <p className="text-muted text-xs mt-2 font-monospace">Retrieving student index...</p>
        </div>
      ) : (
        <div className="card border-0 shadow-sm mb-4">
          <div className="table-responsive">
            <table className="table align-middle table-hover mb-0">
              <thead className="table-light text-muted uppercase text-[10.5px] font-mono">
                <tr>
                  <th scope="col" className="ps-4">student Profile</th>
                  <th scope="col">Student ID</th>
                  <th scope="col">Department</th>
                  <th scope="col">Assigned Cohort</th>
                  <th scope="col">Gender</th>
                  <th scope="col" className="pe-4 text-end">Roster Controls</th>
                </tr>
              </thead>
              <tbody className="text-sm">
                {currentStudents.length > 0 ? (
                  currentStudents.map((stud) => (
                    <tr key={stud.id} id={`student-row-${stud.id}`}>
                      <td className="ps-4">
                        <div className="d-flex align-items-center">
                          <img 
                            referrerPolicy="no-referrer"
                            src={stud.photo} 
                            alt="Student" 
                            className="rounded-circle me-3 object-fit-cover"
                            width={38}
                            height={38}
                            onError={(e) => {
                              (e.target as HTMLImageElement).src = 'https://images.unsplash.com/photo-1539571696357-5a69c17a67c6?w=100';
                            }}
                          />
                          <div>
                            <div className="fw-semibold text-dark leading-tight">{stud.firstName} {stud.lastName}</div>
                            <span className="text-xs text-muted">{stud.email}</span>
                          </div>
                        </div>
                      </td>
                      <td className="font-mono text-xs text-secondary">{stud.studentId}</td>
                      <td>
                        <span className="badge bg-light text-dark border px-2 py-1 text-[11px] font-normal">
                          {stud.departmentName}
                        </span>
                      </td>
                      <td>
                        <span className="text-primary fw-medium">{stud.className || 'Unassigned'}</span>
                      </td>
                      <td>{stud.gender}</td>
                      <td className="pe-4 text-end">
                        <div className="btn-group btn-group-sm">
                          <button 
                            onClick={() => loadProfile(stud.id)} 
                            className="btn btn-outline-secondary" 
                            title="View Transcript / Profile"
                            id={`view-btn-${stud.id}`}
                          >
                            <Eye className="w-3.5 h-3.5" />
                          </button>
                          {adminRole && (
                            <>
                              <button 
                                onClick={() => openEditForm(stud)} 
                                className="btn btn-outline-secondary" 
                                title="Edit Profile Details"
                                id={`edit-btn-${stud.id}`}
                              >
                                <Edit2 className="w-3.5 h-3.5" />
                              </button>
                              <button 
                                onClick={() => handleDeleteStudent(stud.id, `${stud.firstName} ${stud.lastName}`)} 
                                className="btn btn-outline-danger" 
                                title="Purge Record"
                                id={`delete-btn-${stud.id}`}
                              >
                                <Trash2 className="w-3.5 h-3.5" />
                              </button>
                            </>
                          )}
                        </div>
                      </td>
                    </tr>
                  ))
                ) : (
                  <tr>
                    <td colSpan={6} className="text-center py-5 text-muted text-xs font-monospace">
                      No matching student archives found in database index.
                    </td>
                  </tr>
                )}
              </tbody>
            </table>
          </div>

          {/* Table Pagination Controls */}
          {students.length > itemsPerPage && (
            <div className="card-footer bg-transparent border-0 d-flex justify-content-between align-items-center py-3">
              <span className="text-xs text-muted">
                Showing <strong className="text-dark">{indexOfFirstItem + 1}</strong> to <strong className="text-dark">{Math.min(indexOfLastItem, students.length)}</strong> of <strong className="text-dark">{students.length}</strong> students
              </span>
              <nav>
                <ul className="pagination pagination-sm mb-0 gap-1">
                  <li className={`page-item ${currentPage === 1 ? 'disabled' : ''}`}>
                    <button onClick={() => setCurrentPage(prev => prev - 1)} className="page-link border rounded-circle p-1.5 flex items-center justify-center">
                      <ChevronLeft className="w-4 h-4" />
                    </button>
                  </li>
                  <li className={`page-item ${currentPage === totalPages ? 'disabled' : ''}`}>
                    <button onClick={() => setCurrentPage(prev => prev + 1)} className="page-link border rounded-circle p-1.5 flex items-center justify-center">
                      <ChevronRight className="w-4 h-4" />
                    </button>
                  </li>
                </ul>
              </nav>
            </div>
          )}
        </div>
      )}

      {/* CRUD Form Dialog Modal (Overlay) */}
      {formMode && (
        <div className="modal show d-block bg-dark bg-opacity-50" tabIndex={-1} style={{ overflowY: 'auto' }}>
          <div className="modal-dialog modal-dialog-centered modal-lg">
            <div className="modal-content border-0 shadow">
              <div className="modal-header bg-primary text-white py-3">
                <h5 className="modal-title fw-bold text-sm tracking-tight m-0">
                  {formMode === 'add' ? 'Enroll New Student Profile' : 'Modify Student Profile'}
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
                    {/* First Name */}
                    <div className="col-12 col-md-6">
                      <label className="form-label text-xs fw-semibold text-muted font-mono mb-1">First Name *</label>
                      <input 
                        type="text" 
                        required
                        value={formData.firstName}
                        onChange={(e) => setFormData({ ...formData, firstName: e.target.value })}
                        className={`form-control text-sm ${errors.firstName ? 'is-invalid' : ''}`}
                        placeholder="John"
                      />
                      {errors.firstName && <div className="invalid-feedback text-xs">{errors.firstName}</div>}
                    </div>

                    {/* Last Name */}
                    <div className="col-12 col-md-6">
                      <label className="form-label text-xs fw-semibold text-muted font-mono mb-1">Last Name *</label>
                      <input 
                        type="text" 
                        required
                        value={formData.lastName}
                        onChange={(e) => setFormData({ ...formData, lastName: e.target.value })}
                        className={`form-control text-sm ${errors.lastName ? 'is-invalid' : ''}`}
                        placeholder="Doe"
                      />
                      {errors.lastName && <div className="invalid-feedback text-xs">{errors.lastName}</div>}
                    </div>

                    {/* Student ID */}
                    <div className="col-12 col-md-6">
                      <label className="form-label text-xs fw-semibold text-muted font-mono mb-1">Student ID/Roll Number *</label>
                      <input 
                        type="text" 
                        required
                        value={formData.studentId}
                        onChange={(e) => setFormData({ ...formData, studentId: e.target.value })}
                        className={`form-control text-sm font-mono ${errors.studentId ? 'is-invalid' : ''}`}
                        placeholder="e.g. STU-2026-001"
                      />
                      {errors.studentId && <div className="invalid-feedback text-xs">{errors.studentId}</div>}
                    </div>

                    {/* Email */}
                    <div className="col-12 col-md-6">
                      <label className="form-label text-xs fw-semibold text-muted font-mono mb-1">Email Coordinates *</label>
                      <input 
                        type="email" 
                        required
                        value={formData.email}
                        onChange={(e) => setFormData({ ...formData, email: e.target.value })}
                        className={`form-control text-sm ${errors.email ? 'is-invalid' : ''}`}
                        placeholder="johndoe@academia.edu"
                      />
                      {errors.email && <div className="invalid-feedback text-xs">{errors.email}</div>}
                    </div>

                    {/* Personal Coordinates */}
                    <div className="col-12 col-md-6">
                      <label className="form-label text-xs fw-semibold text-muted font-mono mb-1">Contact Phone</label>
                      <input 
                        type="text" 
                        value={formData.phone}
                        onChange={(e) => setFormData({ ...formData, phone: e.target.value })}
                        className="form-control text-sm"
                        placeholder="+1 (555) 000-0000"
                      />
                    </div>

                    {/* Date of Birth */}
                    <div className="col-12 col-md-6">
                      <label className="form-label text-xs fw-semibold text-muted font-mono mb-1">Date of Birth *</label>
                      <input 
                        type="date" 
                        required
                        value={formData.dateOfBirth}
                        onChange={(e) => setFormData({ ...formData, dateOfBirth: e.target.value })}
                        className="form-control text-sm"
                      />
                    </div>

                    {/* Gender */}
                    <div className="col-12 col-md-4">
                      <label className="form-label text-xs fw-semibold text-muted font-mono mb-1">Gender *</label>
                      <select 
                        value={formData.gender}
                        onChange={(e) => setFormData({ ...formData, gender: e.target.value as Student['gender'] })}
                        className="form-select text-sm"
                      >
                        <option value="Male">Male</option>
                        <option value="Female">Female</option>
                        <option value="Other">Other</option>
                      </select>
                    </div>

                    {/* Faculty/Department Alignment */}
                    <div className="col-12 col-md-4">
                      <label className="form-label text-xs fw-semibold text-muted font-mono mb-1">Faculty / Department *</label>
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

                    {/* Class alignment */}
                    <div className="col-12 col-md-4">
                      <label className="form-label text-xs fw-semibold text-muted font-mono mb-1">Class Cohort</label>
                      <select 
                        value={formData.classId}
                        onChange={(e) => setFormData({ ...formData, classId: e.target.value })}
                        className="form-select text-sm"
                      >
                        <option value="">No Class assigned</option>
                        {classes.map(c => (
                          <option key={c.id} value={c.id}>{c.name}</option>
                        ))}
                      </select>
                    </div>

                    {/* Registration Date */}
                    <div className="col-12 col-md-6">
                      <label className="form-label text-xs fw-semibold text-muted font-mono mb-1">Registration Date</label>
                      <input 
                        type="date" 
                        value={formData.registrationDate}
                        onChange={(e) => setFormData({ ...formData, registrationDate: e.target.value })}
                        className="form-control text-sm"
                      />
                    </div>

                    {/* Photo URL */}
                    <div className="col-12 col-md-6">
                      <label className="form-label text-xs fw-semibold text-muted font-mono mb-1">Profile Photo URL</label>
                      <input 
                        type="text" 
                        value={formData.photo}
                        onChange={(e) => setFormData({ ...formData, photo: e.target.value })}
                        className="form-control text-sm"
                        placeholder="https://images.unsplash.com/photo-..."
                      />
                    </div>

                    {/* Address details */}
                    <div className="col-12">
                      <label className="form-label text-xs fw-semibold text-muted font-mono mb-1">Home Address Details</label>
                      <textarea 
                        value={formData.address}
                        onChange={(e) => setFormData({ ...formData, address: e.target.value })}
                        rows={2}
                        className="form-control text-sm"
                        placeholder="Street details, suburb, City..."
                      />
                    </div>
                  </div>
                </div>
                <div className="modal-footer bg-light">
                  <button type="button" onClick={() => setFormMode(null)} className="btn btn-secondary text-xs fw-bold px-3 py-1.5">Cancel</button>
                  <button type="submit" className="btn btn-primary text-xs fw-bold px-3 py-1.5">Save Changes</button>
                </div>
              </form>
            </div>
          </div>
        </div>
      )}

      {/* FULL STUDENT PROFILE DETAILS DIALOG (Modal Overlay) */}
      {profileId && (
        <div className="modal show d-block bg-dark bg-opacity-65" tabIndex={-1} style={{ overflowY: 'auto' }}>
          <div className="modal-dialog modal-dialog-centered modal-xl">
            <div className="modal-content border-0 shadow rounded-3 overflow-hidden">
              <div className="modal-header bg-dark text-white p-3 border-0 d-flex justify-content-between align-items-center">
                <span className="fw-bold tracking-tight text-sm uppercase font-mono">Academic Achievement Profile Card</span>
                <button type="button" onClick={closeProfile} className="btn-close btn-close-white" aria-label="Close"></button>
              </div>

              {loadingProfile || !profileData ? (
                <div className="modal-body text-center py-5">
                  <div className="spinner-border text-primary spinner-border-sm" role="status"></div>
                  <p className="text-muted text-xs mt-2 font-monospace">Digging deep academic transcripts...</p>
                </div>
              ) : (
                <div className="modal-body p-0">
                  {/* Profile Header Block */}
                  <div className="bg-light p-4 border-b">
                    <div className="row align-items-center">
                      <div className="col-12 col-md-3 text-center mb-3 mb-md-0">
                        <img 
                          referrerPolicy="no-referrer"
                          src={profileData.student.photo} 
                          alt="Cover Profile" 
                          className="rounded-3 border shadow-sm object-fit-cover"
                          width={140}
                          height={140}
                          onError={(e) => {
                            (e.target as HTMLImageElement).src = 'https://images.unsplash.com/photo-1539571696357-5a69c17a67c6?w=150';
                          }}
                        />
                      </div>
                      <div className="col-12 col-md-9">
                        <span className="badge bg-primary text-xs font-mono mb-2">{profileData.student.studentId}</span>
                        <h3 className="fw-extrabold text-dark m-0 fs-3">{profileData.student.firstName} {profileData.student.lastName}</h3>
                        <p className="text-muted text-sm mb-3 font-medium d-flex align-items-center flex-wrap gap-2">
                          <span>{profileData.student.departmentName}</span> •
                          <span className="text-primary fw-bold">Cohort: {profileData.student.className}</span>
                        </p>

                        <div className="row g-2 text-xs">
                          <div className="col-12 col-sm-6 d-flex align-items-center text-secondary gap-1.5">
                            <Mail className="w-3.5 h-3.5 text-muted" /> {profileData.student.email}
                          </div>
                          <div className="col-12 col-sm-6 d-flex align-items-center text-secondary gap-1.5">
                            <Phone className="w-3.5 h-3.5 text-muted" /> {profileData.student.phone || 'No phone registered'}
                          </div>
                        </div>
                      </div>
                    </div>
                  </div>

                  {/* Analytics Stats Grid Block */}
                  <div className="row g-0 border-b">
                    <div className="col-6 col-md-3 border-r text-center py-3">
                      <div className="text-muted text-[10px] uppercase font-mono fw-bold tracking-wider mb-0.5">Cumulative GPA</div>
                      <h4 className="fs-3 fw-extrabold text-blue-600 m-0 font-display">{profileData.gpa.toFixed(2)}</h4>
                      <span className="text-[10px] text-muted font-medium">On 4.0 standard scale</span>
                    </div>
                    <div className="col-6 col-md-3 border-sm-none border-r text-center py-3">
                      <div className="text-muted text-[10px] uppercase font-mono fw-bold tracking-wider mb-0.5">Attendance Health</div>
                      <h4 className={`fs-3 fw-extrabold m-0 font-display ${profileData.attendance.summary.attendancePercentage >= 85 ? 'text-green-600' : 'text-danger'}`}>
                        {profileData.attendance.summary.attendancePercentage}%
                      </h4>
                      <span className="text-[10px] text-muted font-medium">Goal limit: 85%</span>
                    </div>
                    <div className="col-6 col-md-3 border-r text-center py-3">
                      <div className="text-muted text-[10px] uppercase font-mono fw-bold tracking-wider mb-0.5">Classes Marked</div>
                      <h4 className="fs-3 fw-extrabold text-dark m-0 font-display">{profileData.attendance.summary.totalDays}</h4>
                      <span className="text-[10px] text-muted font-medium">Historical presence index</span>
                    </div>
                    <div className="col-6 col-md-3 text-center py-3">
                      <div className="text-muted text-[10px] uppercase font-mono fw-bold tracking-wider mb-0.5">Earned Credits</div>
                      <h4 className="fs-3 fw-extrabold text-dark m-0 font-display">{profileData.totalCredits}</h4>
                      <span className="text-[10px] text-muted font-medium">Across active semesters</span>
                    </div>
                  </div>

                  {/* Detailed Tabs Box */}
                  <div className="p-4 bg-white">
                    <div className="row g-4">
                      {/* Left Block: Academic Grades Sheet */}
                      <div className="col-12 col-lg-7">
                        <div className="d-flex align-items-center mb-3">
                          <GraduationCap className="text-primary me-2 w-5 h-5" />
                          <span className="fw-bold text-dark fs-6 font-display">Completed Course Transcript</span>
                        </div>
                        <div className="table-responsive border rounded-3 p-0">
                          <table className="table align-middle table-sm border-0 mb-0 text-xs">
                            <thead className="table-light text-muted uppercase text-[10px] font-mono">
                              <tr>
                                <th scope="col" className="ps-3">Course Code</th>
                                <th scope="col">Course Name</th>
                                <th scope="col" className="text-center">Credits</th>
                                <th scope="col" className="text-center">Score</th>
                                <th scope="col" className="text-center">Grade</th>
                                <th scope="col" className="pe-3 text-end">GPA</th>
                              </tr>
                            </thead>
                            <tbody>
                              {profileData.results.length > 0 ? (
                                profileData.results.map((res: any) => (
                                  <tr key={res.id}>
                                    <td className="ps-3 font-mono text-secondary">{res.courseCode}</td>
                                    <td className="fw-semibold text-dark">{res.courseName}</td>
                                    <td className="text-center font-mono">{res.creditHours}</td>
                                    <td className="text-center font-mono">{res.marks}</td>
                                    <td className="text-center font-mono">
                                      <span className={`badge ${res.grade === 'A' ? 'bg-success' : res.grade === 'B' ? 'bg-primary' : res.grade === 'F' ? 'bg-danger' : 'bg-secondary'}`}>
                                        {res.grade}
                                      </span>
                                    </td>
                                    <td className="pe-3 text-end font-mono text-muted fw-bold">{res.gpa.toFixed(1)}</td>
                                  </tr>
                                ))
                              ) : (
                                <tr>
                                  <td colSpan={6} className="text-center py-4 text-muted font-monospace">No grades posted yet.</td>
                                </tr>
                              )}
                            </tbody>
                          </table>
                        </div>
                      </div>

                      {/* Right Block: Personal details and attendance log summary */}
                      <div className="col-12 col-lg-5">
                        <div className="d-flex align-items-center mb-3">
                          <Mail className="text-primary me-2 w-5 h-5" />
                          <span className="fw-bold text-dark fs-6 font-display">Personal Records</span>
                        </div>
                        <div className="card bg-light border-0 p-3 mb-4 rounded-3 text-xs">
                          <div className="mb-2"><strong className="text-muted font-mono uppercase text-[10px]">Date of Birth:</strong> {profileData.student.dateOfBirth}</div>
                          <div className="mb-2"><strong className="text-muted font-mono uppercase text-[10px]">Home Location:</strong> {profileData.student.address || 'Not registered'}</div>
                          <div className="mb-0"><strong className="text-muted font-mono uppercase text-[10px]">Registry Date:</strong> {profileData.student.registrationDate}</div>
                        </div>

                        <div className="d-flex align-items-center justify-content-between mb-3">
                          <div className="d-flex align-items-center">
                            <Calendar className="text-primary me-2 w-5 h-5" />
                            <span className="fw-bold text-dark fs-6 font-display">Roster Attendance Roll</span>
                          </div>
                          {profileData.attendance.summary.attendancePercentage < 85 && (
                            <span className="badge bg-danger-subtle text-danger text-[10px] border border-danger-subtle px-1.5 py-0.5 d-flex align-items-center">
                              <AlertCircle className="w-3.5 h-3.5 me-1 animate-pulse" /> Attendance Alert
                            </span>
                          )}
                        </div>

                        <div className="border rounded-3 bg-light p-3 text-xs d-flex justify-content-around text-center mb-0">
                          <div>
                            <div className="text-success fw-bold font-mono fs-5">{profileData.attendance.summary.presentDays}</div>
                            <div className="text-muted font-mono text-[9px] uppercase tracking-wider">Present</div>
                          </div>
                          <div className="border-r"></div>
                          <div>
                            <div className="text-warning fw-bold font-mono fs-5">{profileData.attendance.summary.lateDays}</div>
                            <div className="text-muted font-mono text-[9px] uppercase tracking-wider">Late</div>
                          </div>
                          <div className="border-r"></div>
                          <div>
                            <div className="text-danger fw-bold font-mono fs-5">{profileData.attendance.summary.absentDays}</div>
                            <div className="text-muted font-mono text-[9px] uppercase tracking-wider">Absent</div>
                          </div>
                        </div>
                      </div>
                    </div>
                  </div>
                </div>
              )}

              <div className="modal-footer bg-light border-0 p-3">
                <button type="button" onClick={closeProfile} className="btn btn-secondary text-xs fw-bold px-3 py-1.5">Close Profile Card</button>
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
              <div className="modal-body p-4 text-center">
                <Trash2 className="w-12 h-12 text-danger mx-auto mb-3 animate-bounce" />
                <h6 className="fw-bold text-dark mb-2">Delete Academic Record?</h6>
                <p className="text-muted text-xs leading-normal mb-0">
                  Are you sure you want to permanently delete student <strong>{deleteConfirm.name}</strong>? 
                  This action is irreversible and deletes attendance history and exam marks.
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
