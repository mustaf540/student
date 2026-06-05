import { useState, useEffect } from 'react';
import api from '../utils/api';
import { Class, Attendance } from '../types';
import { 
  Calendar, 
  School, 
  Check, 
  X, 
  Clock, 
  Search, 
  Save, 
  Sparkles,
  AlertCircle
} from 'lucide-react';

interface RollCallItem {
  studentId: string;
  studentName: string;
  studentRollNo: string;
  status: 'Present' | 'Absent' | 'Late';
}

export default function AttendanceView() {
  const [classes, setClasses] = useState<Class[]>([]);
  const [selectedClassId, setSelectedClassId] = useState('');
  const [attendanceDate, setAttendanceDate] = useState(new Date().toISOString().split('T')[0]);

  // Sheet states
  const [rollCallSheet, setRollCallSheet] = useState<RollCallItem[]>([]);
  const [loadingSheet, setLoadingSheet] = useState(false);
  const [alertMsg, setAlertMsg] = useState<{ type: 'success' | 'danger'; text: string } | null>(null);

  // Stats / Logs States
  const [attendanceLogs, setAttendanceLogs] = useState<Attendance[]>([]);
  const [loadingLogs, setLoadingLogs] = useState(false);
  const [logsFilterClass, setLogsFilterClass] = useState('');

  useEffect(() => {
    async function loadClasses() {
      try {
        const { data } = await api.get('/classes');
        setClasses(data.classes || []);
        if (data.classes && data.classes.length > 0) {
          setSelectedClassId(data.classes[0].id);
        }
      } catch (err) {
        console.error('Failed loading classes roster for attendance sheet setup:', err);
      }
    }
    loadClasses();
    fetchAttendanceHistory();
  }, []);

  // Sync sheet whenever class or date parameters are adjusted
  useEffect(() => {
    if (selectedClassId && attendanceDate) {
      loadSheetData();
    }
  }, [selectedClassId, attendanceDate]);

  const loadSheetData = async () => {
    try {
      setLoadingSheet(true);
      const { data } = await api.get('/attendance/sheet', {
        params: {
          classId: selectedClassId,
          date: attendanceDate
        }
      });
      setRollCallSheet(data.sheet || []);
    } catch (err) {
      console.error('Error fetching class attendance roll call sheet:', err);
    } finally {
      setLoadingSheet(false);
    }
  };

  const fetchAttendanceHistory = async () => {
    try {
      setLoadingLogs(true);
      const { data } = await api.get('/attendance');
      setAttendanceLogs(data.attendance || []);
    } catch (err) {
      console.error('Error fetching attendance logs history timeline:', err);
    } finally {
      setLoadingLogs(false);
    }
  };

  const updateIndividualStatus = (sid: string, newStatus: RollCallItem['status']) => {
    setRollCallSheet(curr => 
      curr.map(item => item.studentId === sid ? { ...item, status: newStatus } : item)
    );
  };

  const markAllStatus = (targetStatus: RollCallItem['status']) => {
    setRollCallSheet(curr => curr.map(item => ({ ...item, status: targetStatus })));
  };

  const submitAttendanceSheet = async () => {
    if (rollCallSheet.length === 0) return;

    try {
      setAlertMsg(null);
      // Map RollCallItem parameters to match { studentId, status } schema
      const recordsToPost = rollCallSheet.map(item => ({
        studentId: item.studentId,
        status: item.status
      }));

      await api.post('/attendance', {
        date: attendanceDate,
        records: recordsToPost
      });

      setAlertMsg({ type: 'success', text: `Attendance saved successfully for ${attendanceDate}!` });
      await fetchAttendanceHistory();
      
      // Auto dismiss alert
      setTimeout(() => {
        setAlertMsg(null);
      }, 4000);
    } catch (err) {
      console.error('Failed posting batch attendance changes:', err);
      setAlertMsg({ type: 'danger', text: 'Error posting attendance marks to server.' });
    }
  };

  // Process logs details
  const filteredLogs = attendanceLogs.filter(log => {
    if (logsFilterClass) {
      return log.classId === logsFilterClass;
    }
    return true;
  });

  return (
    <div className="animate-fade">
      {/* Page Header */}
      <div className="mb-4">
        <h2 className="fs-3 fw-bold text-dark tracking-tight mb-1">Attendance Roll Call</h2>
        <p className="text-muted text-sm mb-0">Record daily classroom presences, manage bulk roll markings and review historical absence ratios.</p>
      </div>

      <div className="row g-4">
        
        {/* Step 1 & 2: Mark Class roll call roster */}
        <div className="col-12 col-xl-8 col-lg-7">
          <div className="card border-0 shadow-sm rounded-3 mb-0">
            <div className="card-header bg-white border-0 py-3 d-flex flex-wrap justify-content-between align-items-center gap-3">
              <div className="d-flex align-items-center">
                <Sparkles className="text-primary me-2 w-5 h-5 animate-pulse" />
                <h4 className="card-title text-dark fs-5 fw-bold mb-0">Active Roll Marking</h4>
              </div>
              <div className="btn-group btn-group-sm">
                <button onClick={() => markAllStatus('Present')} className="btn btn-outline-success font-semibold text-[10.5px]">Mark All Present</button>
                <button onClick={() => markAllStatus('Absent')} className="btn btn-outline-danger font-semibold text-[10.5px]">Mark All Absent</button>
              </div>
            </div>

            {/* Selector parameters box */}
            <div className="card-body bg-light border-y py-3 px-4">
              <div className="row g-3">
                <div className="col-12 col-sm-6">
                  <label className="form-label text-[10px] uppercase font-mono fw-bold text-muted mb-1">Class Cohort Group</label>
                  <select 
                    value={selectedClassId}
                    onChange={(e) => setSelectedClassId(e.target.value)}
                    className="form-select text-xs font-semibold"
                  >
                    {classes.map(c => (
                      <option key={c.id} value={c.id}>{c.name} ({c.departmentName})</option>
                    ))}
                  </select>
                </div>
                <div className="col-12 col-sm-6">
                  <label className="form-label text-[10px] uppercase font-mono fw-bold text-muted mb-1">Roll Call Date</label>
                  <input 
                    type="date" 
                    value={attendanceDate}
                    onChange={(e) => setAttendanceDate(e.target.value)}
                    className="form-control text-xs font-semibold font-mono"
                  />
                </div>
              </div>
            </div>

            {/* List of Student checklist */}
            <div className="card-body p-0">
              {alertMsg && (
                <div className={`alert alert-${alertMsg.type} mx-4 mt-3 mb-0 px-3 py-2 text-xs font-semibold`} role="alert">
                  {alertMsg.text}
                </div>
              )}

              {loadingSheet ? (
                <div className="text-center py-5">
                  <div className="spinner-border text-primary spinner-border-sm" role="status"></div>
                  <p className="text-muted text-xs mt-2 font-monospace">Retrieving roll sheet...</p>
                </div>
              ) : rollCallSheet.length > 0 ? (
                <div className="list-group list-group-flush" id="roll-call-list">
                  {rollCallSheet.map((item) => (
                    <div key={item.studentId} className="list-group-item bg-transparent py-3 px-4 d-flex flex-column flex-sm-row justify-content-between align-items-start align-items-sm-center gap-3">
                      <div>
                        <span className="text-[10px] font-mono text-muted d-block uppercase fw-bold mb-0.5">{item.studentRollNo}</span>
                        <div className="text-sm fw-bold text-dark">{item.studentName}</div>
                      </div>

                      {/* Multistate toggling options */}
                      <div className="d-flex align-items-center gap-1.5" id={`roll-buttons-${item.studentId}`}>
                        {/* Present */}
                        <button 
                          onClick={() => updateIndividualStatus(item.studentId, 'Present')}
                          className={`btn btn-sm d-inline-flex align-items-center font-bold text-xs px-2.5 py-1 ${
                            item.status === 'Present' 
                              ? 'btn-success' 
                              : 'btn-outline-success font-normal bg-white'
                          }`}
                        >
                          <Check className="w-3.5 h-3.5 me-1" /> Present
                        </button>

                        {/* Late */}
                        <button 
                          onClick={() => updateIndividualStatus(item.studentId, 'Late')}
                          className={`btn btn-sm d-inline-flex align-items-center font-bold text-xs px-2.5 py-1 ${
                            item.status === 'Late' 
                              ? 'btn-warning text-dark' 
                              : 'btn-outline-warning text-dark font-normal bg-white'
                          }`}
                        >
                          <Clock className="w-3.5 h-3.5 me-1" /> Late
                        </button>

                        {/* Absent */}
                        <button 
                          onClick={() => updateIndividualStatus(item.studentId, 'Absent')}
                          className={`btn btn-sm d-inline-flex align-items-center font-bold text-xs px-2.5 py-1 ${
                            item.status === 'Absent' 
                              ? 'btn-danger' 
                              : 'btn-outline-danger font-normal bg-white'
                          }`}
                        >
                          <X className="w-3.5 h-3.5 me-1" /> Absent
                        </button>
                      </div>
                    </div>
                  ))}
                </div>
              ) : (
                <div className="text-center py-5 text-muted px-4">
                  <AlertCircle className="w-10 h-10 mb-2 text-warning opacity-75" />
                  <p className="text-sm fw-semibold mb-1"> Roster is Empty</p>
                  <p className="text-xs text-muted mb-0">No active students belong to this classroom cohort. Associate students under "Classes" first!</p>
                </div>
              )}
            </div>

            {rollCallSheet.length > 0 && (
              <div className="card-footer bg-light p-3 text-end">
                <button onClick={submitAttendanceSheet} className="btn btn-primary d-inline-flex align-items-center text-xs fw-semibold px-4.5 py-2">
                  <Save className="w-4 h-4 me-1.5" /> Commit Attendance Marks
                </button>
              </div>
            )}
          </div>
        </div>

        {/* Step 3: Historical Audit logs checklist */}
        <div className="col-12 col-xl-4 col-lg-5">
          <div className="card border-0 shadow-sm rounded-3 h-100">
            <div className="card-header bg-white border-0 py-3">
              <h4 className="card-title text-dark fs-5 fw-bold mb-0">Historical Attendance Roll</h4>
            </div>
            
            {/* Filter class */}
            <div className="card-body bg-light border-y py-2.5 px-3">
              <select 
                value={logsFilterClass}
                onChange={(e) => setLogsFilterClass(e.target.value)}
                className="form-select form-select-sm text-xs"
              >
                <option value="">All Cohorts Logs</option>
                {classes.map(c => (
                  <option key={c.id} value={c.id}>{c.name}</option>
                ))}
              </select>
            </div>

            <div className="card-body p-0" style={{ maxHeight: '420px', overflowY: 'auto' }}>
              {loadingLogs ? (
                <div className="text-center py-4">
                  <div className="spinner-border text-primary spinner-border-sm" role="status"></div>
                </div>
              ) : filteredLogs.length > 0 ? (
                <div className="list-group list-group-flush text-xs">
                  {filteredLogs.slice(0, 40).map((log) => (
                    <div key={log.id} className="list-group-item d-flex align-items-center justify-content-between py-2.5 px-3">
                      <div>
                        <div className="fw-semibold text-dark leading-tight">{log.studentName}</div>
                        <span className="text-[10px] text-muted font-mono">{log.date} • {log.studentRollNo}</span>
                      </div>
                      <span className={`badge px-2 py-1 font-semibold ${
                        log.status === 'Present' 
                          ? 'bg-success-subtle text-success border border-success-subtle' 
                          : log.status === 'Late' 
                            ? 'bg-warning-subtle text-warning border border-warning-subtle' 
                            : 'bg-danger-subtle text-danger border border-danger-subtle'
                      }`}>
                        {log.status}
                      </span>
                    </div>
                  ))}
                </div>
              ) : (
                <div className="text-center py-5 text-muted text-xs font-monospace">No logged presence history.</div>
              )}
            </div>
          </div>
        </div>

      </div>
    </div>
  );
}
