import { useState, useEffect } from 'react';
import api from '../utils/api';
import { Student, Department, Class, Teacher, Course } from '../types';
import { 
  Users, 
  UserSquare2, 
  BookOpen, 
  School, 
  Building2, 
  ArrowRight, 
  Activity, 
  GraduationCap, 
  Calendar,
  AlertTriangle
} from 'lucide-react';
import { 
  ResponsiveContainer, 
  BarChart, 
  Bar, 
  XAxis, 
  YAxis, 
  Tooltip, 
  LineChart, 
  Line, 
  CartesianGrid,
  Legend,
  Cell
} from 'recharts';

export default function DashboardView({ onNavigate }: { onNavigate: (tab: string) => void }) {
  const [loading, setLoading] = useState(true);
  const [stats, setStats] = useState({
    studentsCount: 0,
    teachersCount: 0,
    classesCount: 0,
    coursesCount: 0,
    departmentsCount: 0
  });
  const [recentStudents, setRecentStudents] = useState<Student[]>([]);
  const [deptReport, setDeptReport] = useState<any[]>([]);
  const [attendanceReport, setAttendanceReport] = useState<any>(null);
  const [resultsReport, setResultsReport] = useState<any>(null);
  const [errorCount, setErrorCount] = useState<string | null>(null);

  useEffect(() => {
    async function loadDashboardData() {
      try {
        setLoading(true);
        const [studRes, teachRes, classRes, courRes, deptRepRes, attRepRes, resRepRes] = await Promise.all([
          api.get('/students'),
          api.get('/teachers'),
          api.get('/classes'),
          api.get('/courses'),
          api.get('/reports/departments'),
          api.get('/reports/attendance'),
          api.get('/reports/results')
        ]);

        setStats({
          studentsCount: studRes.data.students.length,
          teachersCount: teachRes.data.teachers.length,
          classesCount: classRes.data.classes.length,
          coursesCount: courRes.data.courses.length,
          departmentsCount: deptRepRes.data.departmentReports.length
        });

        // Set recent students (sorted by date, show last 5)
        const sortedStudents = [...studRes.data.students]
          .sort((a, b) => new Date(b.createdAt).getTime() - new Date(a.createdAt).getTime())
          .slice(0, 5);
        setRecentStudents(sortedStudents);

        setDeptReport(deptRepRes.data.departmentReports || []);
        setAttendanceReport(attRepRes.data.summary || null);
        setResultsReport(resRepRes.data.summary || null);
        setErrorCount(null);
      } catch (err) {
        console.error('Failed loading dashboard aggregations:', err);
        setErrorCount('Could not pull fresh analytics database reports.');
      } finally {
        setLoading(false);
      }
    }
    loadDashboardData();
  }, []);

  if (loading) {
    return (
      <div className="d-flex flex-column justify-content-center align-items-center py-5 min-vh-50">
        <div className="spinner-border text-primary mb-3" role="status">
          <span className="visually-hidden">Loading system telemetry...</span>
        </div>
        <p className="text-muted font-monospace text-xs">Assembling system indices & databases...</p>
      </div>
    );
  }

  // Pre-process chart data
  const BAR_COLORS = ['#3b82f6', '#10b981', '#f59e0b', '#8b5cf6', '#ec4899'];

  const gradeData = resultsReport?.gradeDistribution 
    ? Object.keys(resultsReport.gradeDistribution).map(key => ({
        grade: `Grade ${key}`,
        count: resultsReport.gradeDistribution[key]
      }))
    : [];

  return (
    <div id="dashboard-view-module" className="animate-fade">
      {/* Welcome Row */}
      <div className="row mb-4 align-items-center">
        <div className="col-12 col-md-8">
          <h2 className="fs-3 fw-bold text-dark tracking-tight mb-1" id="dash-greeting">
            Academic Performance Dashboard
          </h2>
          <p className="text-muted text-sm mb-0">
            Real-time visual reports of student rosters, daily logs, department distribution, and exam results.
          </p>
        </div>
        <div className="col-12 col-md-4 text-md-end mt-3 mt-md-0">
          <div className="d-inline-flex align-items-center bg-white border rounded px-3 py-2 text-xs">
            <Calendar className="text-primary me-2 w-4 h-4" />
            <span className="fw-semibold font-mono">Academic Year: {resultsReport?.academicYear || '2025-2026'}</span>
          </div>
        </div>
      </div>

      {errorCount && (
        <div className="alert alert-warning d-flex align-items-center mb-4" role="alert">
          <AlertTriangle className="me-2 text-warning w-5 h-5" />
          <div className="text-sm font-medium">{errorCount}</div>
        </div>
      )}

      {/* Metric Cards Row */}
      <div className="row g-3 mb-4" id="stats-counter-board">
        {/* Total Students */}
        <div className="col-12 col-sm-6 col-md-4 col-xl-2.4 col-lg-4">
          <div className="card h-100 border-0 shadow-sm rounded-3 hover:transform transition duration-300">
            <div className="card-body p-3 d-flex align-items-center justify-content-between">
              <div>
                <div className="text-muted text-[11px] fw-bold uppercase tracking-wider mb-1">Students</div>
                <h3 className="fs-2 fw-extrabold text-dark mb-0 font-display">{stats.studentsCount}</h3>
              </div>
              <div className="p-2.5 bg-blue-50 text-blue-600 rounded-3">
                <Users className="w-6 h-6" />
              </div>
            </div>
            <div className="card-footer bg-transparent border-0 pt-0 pb-3 px-3">
              <button onClick={() => onNavigate('students')} className="btn btn-link p-0 text-decoration-none text-blue-600 font-semibold text-xs d-flex align-items-center">
                Manage Directory <ArrowRight className="w-3.5 h-3.5 ms-1" />
              </button>
            </div>
          </div>
        </div>

        {/* Total Teachers */}
        <div className="col-12 col-sm-6 col-md-4 col-xl-2.4 col-lg-4">
          <div className="card h-100 border-0 shadow-sm rounded-3 hover:transform transition duration-300">
            <div className="card-body p-3 d-flex align-items-center justify-content-between">
              <div>
                <div className="text-muted text-[11px] fw-bold uppercase tracking-wider mb-1">Teachers</div>
                <h3 className="fs-2 fw-extrabold text-dark mb-0 font-display">{stats.teachersCount}</h3>
              </div>
              <div className="p-2.5 bg-green-50 text-green-600 rounded-3">
                <UserSquare2 className="w-6 h-6" />
              </div>
            </div>
            <div className="card-footer bg-transparent border-0 pt-0 pb-3 px-3">
              <button onClick={() => onNavigate('teachers')} className="btn btn-link p-0 text-decoration-none text-green-600 font-semibold text-xs d-flex align-items-center">
                Manage Instructors <ArrowRight className="w-3.5 h-3.5 ms-1" />
              </button>
            </div>
          </div>
        </div>

        {/* Total Courses */}
        <div className="col-12 col-sm-6 col-md-4 col-xl-2.4 col-lg-4">
          <div className="card h-100 border-0 shadow-sm rounded-3 hover:transform transition duration-300">
            <div className="card-body p-3 d-flex align-items-center justify-content-between">
              <div>
                <div className="text-muted text-[11px] fw-bold uppercase tracking-wider mb-1">Courses</div>
                <h3 className="fs-2 fw-extrabold text-dark mb-0 font-display">{stats.coursesCount}</h3>
              </div>
              <div className="p-2.5 bg-yellow-50 text-yellow-600 rounded-3">
                <BookOpen className="w-6 h-6" />
              </div>
            </div>
            <div className="card-footer bg-transparent border-0 pt-0 pb-3 px-3">
              <button onClick={() => onNavigate('courses')} className="btn btn-link p-0 text-decoration-none text-yellow-700 font-semibold text-xs d-flex align-items-center">
                View Syllabus <ArrowRight className="w-3.5 h-3.5 ms-1" />
              </button>
            </div>
          </div>
        </div>

        {/* Total Classes */}
        <div className="col-12 col-sm-6 col-md-4 col-xl-2.4 col-lg-4">
          <div className="card h-100 border-0 shadow-sm rounded-3 hover:transform transition duration-300">
            <div className="card-body p-3 d-flex align-items-center justify-content-between">
              <div>
                <div className="text-muted text-[11px] fw-bold uppercase tracking-wider mb-1">Classes</div>
                <h3 className="fs-2 fw-extrabold text-dark mb-0 font-display">{stats.classesCount}</h3>
              </div>
              <div className="p-2.5 bg-purple-50 text-purple-600 rounded-3">
                <School className="w-6 h-6" />
              </div>
            </div>
            <div className="card-footer bg-transparent border-0 pt-0 pb-3 px-3">
              <button onClick={() => onNavigate('classes')} className="btn btn-link p-0 text-decoration-none text-purple-600 font-semibold text-xs d-flex align-items-center">
                Assign Cohorts <ArrowRight className="w-3.5 h-3.5 ms-1" />
              </button>
            </div>
          </div>
        </div>

        {/* Total Departments */}
        <div className="col-12 col-sm-6 col-md-4 col-xl-2.4 col-lg-4">
          <div className="card h-100 border-0 shadow-sm rounded-3 hover:transform transition duration-300">
            <div className="card-body p-3 d-flex align-items-center justify-content-between">
              <div>
                <div className="text-muted text-[11px] fw-bold uppercase tracking-wider mb-1">Departments</div>
                <h3 className="fs-2 fw-extrabold text-dark mb-0 font-display">{stats.departmentsCount}</h3>
              </div>
              <div className="p-2.5 bg-red-50 text-red-600 rounded-3">
                <Building2 className="w-6 h-6" />
              </div>
            </div>
            <div className="card-footer bg-transparent border-0 pt-0 pb-3 px-3">
              <button onClick={() => onNavigate('departments')} className="btn btn-link p-0 text-decoration-none text-red-600 font-semibold text-xs d-flex align-items-center">
                Configure Faculties <ArrowRight className="w-3.5 h-3.5 ms-1" />
              </button>
            </div>
          </div>
        </div>
      </div>

      {/* Graphical Insights */}
      <div className="row g-4 mb-4">
        {/* Attendance Daily Logs */}
        <div className="col-12 col-lg-8">
          <div className="card border-0 shadow-sm h-100">
            <div className="card-header bg-white border-0 py-3 d-flex align-items-center justify-content-between">
              <div className="d-flex align-items-center">
                <Activity className="text-primary me-2 w-5 h-5" />
                <h4 className="card-title text-dark fs-5 fw-bold mb-0">Roster Attendance Roll Trends</h4>
              </div>
              {attendanceReport && (
                <span className="badge bg-success-subtle text-success fs-xs border border-success-subtle px-2.5 py-1 text-xs">
                  Averages: {attendanceReport.overallRate}% Presence
                </span>
              )}
            </div>
            <div className="card-body">
              {attendanceReport?.dailyTrend && attendanceReport.dailyTrend.length > 0 ? (
                <div className="w-100 h-64">
                  <ResponsiveContainer width="100%" height={250}>
                    <LineChart data={attendanceReport.dailyTrend} margin={{ top: 10, right: 10, left: -20, bottom: 0 }}>
                      <CartesianGrid strokeDasharray="3 3" stroke="#f1f5f9" />
                      <XAxis dataKey="date" stroke="#94a3b8" fontSize={10} fontFamily="monospace" />
                      <YAxis stroke="#94a3b8" fontSize={10} domain={[40, 100]} />
                      <Tooltip contentStyle={{ fontSize: '11px', fontFamily: 'sans-serif' }} />
                      <Legend wrapperStyle={{ fontSize: '11px' }} />
                      <Line type="monotone" dataKey="rate" name="Attendance %" stroke="#3b82f6" strokeWidth={3} activeDot={{ r: 6 }} />
                    </LineChart>
                  </ResponsiveContainer>
                </div>
              ) : (
                <div className="text-center py-5">
                  <Calendar className="text-muted w-10 h-10 mb-2 opacity-50" />
                  <p className="text-muted text-xs font-monospace">No cumulative attendance timeline posted yet.</p>
                </div>
              )}
            </div>
          </div>
        </div>

        {/* Grade Distribution */}
        <div className="col-12 col-lg-4">
          <div className="card border-0 shadow-sm h-100">
            <div className="card-header bg-white border-0 py-3 d-flex align-items-center">
              <GraduationCap className="text-primary me-2 w-5 h-5" />
              <h4 className="card-title text-dark fs-5 fw-bold mb-0">Grade Scale Distribution</h4>
            </div>
            <div className="card-body">
              {gradeData.length > 0 ? (
                <div className="w-100 h-64">
                  <ResponsiveContainer width="100%" height={220}>
                    <BarChart data={gradeData} margin={{ top: 10, right: 10, left: -25, bottom: 0 }}>
                      <CartesianGrid strokeDasharray="3 3" stroke="#f1f5f9" />
                      <XAxis dataKey="grade" stroke="#94a3b8" fontSize={10} />
                      <YAxis stroke="#94a3b8" fontSize={10} allowDecimals={false} />
                      <Tooltip contentStyle={{ fontSize: '11px' }} />
                      <Bar dataKey="count" name="Grade Count">
                        {gradeData.map((entry, index) => (
                          <Cell key={`cell-${index}`} fill={BAR_COLORS[index % BAR_COLORS.length]} />
                        ))}
                      </Bar>
                    </BarChart>
                  </ResponsiveContainer>
                  <div className="text-center text-[11px] text-muted">
                    Passing Ratio: <strong className="text-success">{resultsReport?.passRate}%</strong> of entries
                  </div>
                </div>
              ) : (
                <div className="text-center py-5">
                  <GraduationCap className="text-muted w-10 h-10 mb-2 opacity-50" />
                  <p className="text-muted text-xs font-monospace">No academic exam marks submitted yet.</p>
                </div>
              )}
            </div>
          </div>
        </div>
      </div>

      {/* Secondary Tables Roster Row */}
      <div className="row g-4 mb-4">
        {/* Recent Students List */}
        <div className="col-12 col-lg-7">
          <div className="card border-0 shadow-sm h-100">
            <div className="card-header bg-white border-0 py-3 d-flex align-items-center justify-content-between">
              <h4 className="card-title text-dark fs-5 fw-bold mb-0">Recently Registered Students</h4>
              <button onClick={() => onNavigate('students')} className="btn btn-outline-primary btn-sm px-2.5 py-1 text-xs font-semibold">
                View All
              </button>
            </div>
            <div className="table-responsive">
              <table className="table align-middle table-hover mb-0">
                <thead className="table-light text-muted text-xs uppercase font-mono">
                  <tr>
                    <th scope="col" className="ps-4">Student</th>
                    <th scope="col">Roll Number</th>
                    <th scope="col">Faculty / Dept</th>
                    <th scope="col" className="pe-4 text-end">Reg Date</th>
                  </tr>
                </thead>
                <tbody className="text-sm">
                  {recentStudents.length > 0 ? (
                    recentStudents.map((stud) => (
                      <tr key={stud.id}>
                        <td className="ps-4">
                          <div className="d-flex align-items-center">
                            <img 
                              referrerPolicy="no-referrer"
                              src={stud.photo} 
                              alt="Profile" 
                              className="rounded-circle me-2 object-fit-cover"
                              width={32}
                              height={32}
                              onError={(e) => {
                                (e.target as HTMLImageElement).src = 'https://images.unsplash.com/photo-1539571696357-5a69c17a67c6?w=100';
                              }}
                            />
                            <div>
                              <div className="fw-semibold text-dark leading-tight">{stud.firstName} {stud.lastName}</div>
                              <span className="text-[10.5px] text-muted">{stud.email}</span>
                            </div>
                          </div>
                        </td>
                        <td className="font-mono text-xs text-secondary">{stud.studentId}</td>
                        <td>{stud.departmentName}</td>
                        <td className="pe-4 text-end font-mono text-xs">{stud.registrationDate}</td>
                      </tr>
                    ))
                  ) : (
                    <tr>
                      <td colSpan={4} className="text-center py-4 text-muted text-xs font-monospace">
                        No students submitted yet.
                      </td>
                    </tr>
                  )}
                </tbody>
              </table>
            </div>
          </div>
        </div>

        {/* Faculty Statistics & Distribution Summary */}
        <div className="col-12 col-lg-5">
          <div className="card border-0 shadow-sm h-100">
            <div className="card-header bg-white border-0 py-3">
              <h4 className="card-title text-dark fs-5 fw-bold mb-0">Department Operations Summary</h4>
            </div>
            <div className="card-body p-0">
              <div className="list-group list-group-flush">
                {deptReport.length > 0 ? (
                  deptReport.map((dept, index) => (
                    <div key={dept.departmentId} className="list-group-item bg-transparent py-3 px-4 flex flex-col justify-between">
                      <div className="d-flex justify-content-between align-items-center mb-1.5">
                        <span className="fw-semibold text-sm text-dark">{dept.departmentName}</span>
                        <span className="badge bg-blue-50 text-blue-600 rounded border border-blue-100 text-[10.5px] font-mono px-2 py-0.5">
                          {dept.studentsCount} Students
                        </span>
                      </div>
                      <div className="d-flex align-items-center justify-content-between gap-2 text-xs text-muted">
                        <div>Instructors: <span className="fw-bold text-dark font-mono">{dept.teachersCount}</span></div>
                        <div>Courses: <span className="fw-bold text-dark font-mono">{dept.coursesCount}</span></div>
                        <div>Avg score: <span className="fw-bold text-success font-mono">{dept.averageScore}%</span></div>
                      </div>
                    </div>
                  ))
                ) : (
                  <div className="text-center py-5 text-muted text-xs font-monospace">
                    No department indices loaded.
                  </div>
                )}
              </div>
            </div>
          </div>
        </div>
      </div>
    </div>
  );
}
