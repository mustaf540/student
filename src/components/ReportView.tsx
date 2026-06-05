import { useState, useEffect } from 'react';
import api from '../utils/api';
import { 
  FileSpreadsheet, 
  Download, 
  AlertTriangle, 
  Award, 
  Database, 
  Search, 
  Copy, 
  Check, 
  BarChart4, 
  BookmarkCheck
} from 'lucide-react';

export default function ReportView() {
  const [loading, setLoading] = useState(true);
  const [copied, setCopied] = useState(false);
  const [genders, setGenders] = useState<any[]>([]);
  const [warnings, setWarnings] = useState<any[]>([]);
  const [achievers, setAchievers] = useState<any[]>([]);
  const [sqlSchema, setSqlSchema] = useState('');

  useEffect(() => {
    async function loadReportsData() {
      try {
        setLoading(true);
        // Fire multi-giga parallel report requests
        const [demoRes, attRes, resRes, sqlRes] = await Promise.all([
          api.get('/reports/demographics'),
          api.get('/reports/attendance'),
          api.get('/reports/results'),
          api.get('/reports/sql')
        ]);

        setGenders(demoRes.data.genderDistribution || []);
        
        // Filter students under 85% attendance
        setWarnings(attRes.data.warningStudents || []);

        // High achievers (GPA >= 3.6)
        setAchievers(resRes.data.highAchievers || []);

        setSqlSchema(sqlRes.data.schema || '');
      } catch (err) {
        console.error('Error fetching institutional aggregate reports:', err);
      } finally {
        setLoading(false);
      }
    }
    loadReportsData();
  }, []);

  const handleCopySql = () => {
    navigator.clipboard.writeText(sqlSchema);
    setCopied(true);
    setTimeout(() => {
      setCopied(false);
    }, 2000);
  };

  // Helper to trigger direct client-side CSV downloads
  const downloadCSV = (title: string, headers: string[], rows: string[][]) => {
    const csvContent = "data:text/csv;charset=utf-8," 
      + [headers.join(','), ...rows.map(e => e.map(val => `"${val.replace(/"/g, '""')}"`).join(','))].join('\n');
    
    const encodedUri = encodeURI(csvContent);
    const link = document.createElement("a");
    link.setAttribute("href", encodedUri);
    link.setAttribute("download", `${title.toLowerCase().replace(/[^a-z0-9]+/g, '_')}_report.csv`);
    document.body.appendChild(link);
    link.click();
    document.body.removeChild(link);
  };

  const handleDownloadAchievers = () => {
    const headers = ['Student ID', 'Student Name', 'Academic Department', 'Academic GPA'];
    const rows = achievers.map(a => [
      a.studentRollNo,
      a.studentName,
      a.departmentName,
      String(a.gpa.toFixed(2))
    ]);
    downloadCSV('High_Achievers_Honor_Roll', headers, rows);
  };

  const handleDownloadAttendanceAlerts = () => {
    const headers = ['Student ID', 'Student Name', 'Academic Department', 'Presence Ratio %'];
    const rows = warnings.map(w => [
      w.studentRollNo,
      w.studentName,
      w.departmentName,
      String(w.attendancePercentage)
    ]);
    downloadCSV('Attendance_Warnings_Sheet', headers, rows);
  };

  if (loading) {
    return (
      <div className="text-center py-5">
        <div className="spinner-border text-primary spinner-border-sm" role="status"></div>
        <p className="text-muted text-xs mt-2 font-monospace">Compiling data indices...</p>
      </div>
    );
  }

  return (
    <div className="animate-fade" id="reports-module-sheet">
      <div className="mb-4">
        <h2 className="fs-3 fw-bold text-dark tracking-tight mb-1">Institutional Audit & Reports</h2>
        <p className="text-muted text-sm mb-0">Generate data tables for student demographics, attendance alerts, and access clean SQL definitions.</p>
      </div>

      <div className="row g-4 mb-4">
        {/* Box Left: High Achievers honor roll */}
        <div className="col-12 col-md-6 col-lg-4">
          <div className="card border-0 shadow-sm rounded-3 h-100 flex flex-col justify-between">
            <div className="card-body p-4">
              <div className="d-flex align-items-center mb-3 text-success gap-2">
                <div className="p-2 bg-success-50 rounded-3">
                  <Award className="w-6 h-6" />
                </div>
                <h4 className="fs-5 fw-extrabold text-dark m-0 font-display">Academic Honor Roll</h4>
              </div>
              <p className="text-muted text-xs mb-3.5 leading-relaxed">
                Aggregates all students maintaining an outstanding cumulative Grade Point Average of <strong className="text-success">3.6 or higher</strong>. Recommended for scholarships list.
              </p>

              {/* Mini roll checklist preview */}
              <div className="border rounded-3 p-0 max-h-48 overflow-y-auto mb-0" style={{ maxHeight: '160px' }}>
                <div className="list-group list-group-flush text-xs">
                  {achievers.length > 0 ? (
                    achievers.slice(0, 10).map((a) => (
                      <div key={a.id} className="list-group-item d-flex justify-content-between py-2 px-3">
                        <div>
                          <strong className="text-dark d-block leading-tight">{a.studentName}</strong>
                          <span className="text-[10px] text-muted font-mono">{a.studentRollNo}</span>
                        </div>
                        <span className="fw-extrabold text-success font-mono align-self-center">{a.gpa.toFixed(2)} GPA</span>
                      </div>
                    ))
                  ) : (
                    <div className="p-3 text-center text-muted font-monospace text-xs">Honor roll is pristine.</div>
                  )}
                </div>
              </div>
            </div>

            {achievers.length > 0 && (
              <div className="card-footer bg-light border-0 py-2.5 px-4">
                <button onClick={handleDownloadAchievers} className="btn btn-outline-success btn-sm w-full font-semibold text-xs d-flex align-items-center justify-content-center gap-1.5">
                  <Download className="w-3.5 h-3.5" /> Export Honor Roll CSV
                </button>
              </div>
            )}
          </div>
        </div>

        {/* Box Middle: Attendance alerts list below 85% */}
        <div className="col-12 col-md-6 col-lg-4">
          <div className="card border-0 shadow-sm rounded-3 h-100 flex flex-col justify-between">
            <div className="card-body p-4">
              <div className="d-flex align-items-center mb-3 text-danger gap-2">
                <div className="p-2 bg-danger-50 rounded-3">
                  <AlertTriangle className="w-6 h-6 animate-pulse" />
                </div>
                <h4 className="fs-5 fw-extrabold text-dark m-0 font-display">Attendance Warnings (<span className="text-danger">&lt;85%</span>)</h4>
              </div>
              <p className="text-muted text-xs mb-3.5 leading-relaxed">
                Highlights enrolled students falling below the critical class presence threshold of <strong className="text-danger">85% minimum attendance</strong>. Recommended for dean warnings.
              </p>

              {/* Mini roster checklist preview */}
              <div className="border rounded-3 p-0 overflow-y-auto mb-0" style={{ maxHeight: '160px' }}>
                <div className="list-group list-group-flush text-xs">
                  {warnings.length > 0 ? (
                    warnings.slice(0, 10).map((w) => (
                      <div key={w.id} className="list-group-item d-flex justify-content-between py-2 px-3">
                        <div>
                          <strong className="text-dark d-block leading-tight">{w.studentName}</strong>
                          <span className="text-[10px] text-muted font-mono">{w.studentRollNo}</span>
                        </div>
                        <span className="fw-bold text-danger font-mono align-self-center text-xs">{w.attendancePercentage}% Rate</span>
                      </div>
                    ))
                  ) : (
                    <div className="p-3 text-center text-success font-monospace text-xs">
                      All rosters meet attendance limits!
                    </div>
                  )}
                </div>
              </div>
            </div>

            {warnings.length > 0 && (
              <div className="card-footer bg-light border-0 py-2.5 px-4">
                <button onClick={handleDownloadAttendanceAlerts} className="btn btn-outline-danger btn-sm w-full font-semibold text-xs d-flex align-items-center justify-content-center gap-1.5">
                  <Download className="w-3.5 h-3.5" /> Export Alerts CSV
                </button>
              </div>
            )}
          </div>
        </div>

        {/* Box Right: Demographics statistics summary */}
        <div className="col-12 col-md-12 col-lg-4">
          <div className="card border-0 shadow-sm rounded-3 h-100 flex flex-col justify-between">
            <div className="card-body p-4">
              <div className="d-flex align-items-center mb-3 text-blue gap-2">
                <div className="p-2 bg-blue-50 rounded-3">
                  <BarChart4 className="w-6 h-6 text-blue-600" />
                </div>
                <h4 className="fs-5 fw-extrabold text-dark m-0 font-display">Student Demographics</h4>
              </div>
              <p className="text-muted text-xs mb-3.5 leading-relaxed">
                Primary gender-split aggregates across our local SQLite database registry indices:
              </p>

              <div className="list-group list-group-flush border rounded-3 text-xs mb-0">
                {genders.length > 0 ? (
                  genders.map((g) => (
                    <div key={g.gender} className="list-group-item d-flex justify-content-between py-2.5 px-3">
                      <span className="fw-semibold text-dark">{g.gender} Identity</span>
                      <span className="font-mono text-muted">{g.count} head counts ({g.percentage}%)</span>
                    </div>
                  ))
                ) : (
                  <div className="p-3 text-center text-muted font-monospace text-xs">Demographics indicators are blank.</div>
                )}
              </div>
            </div>
            
            <div className="card-footer bg-transparent border-0 pt-0 pb-4 px-4 text-center">
              <span className="text-[10px] text-muted font-mono uppercase tracking-wider">Updates live on every enrollment</span>
            </div>
          </div>
        </div>
      </div>

      {/* SQL SCHEMA CODE EXPLORER PANEL */}
      <div className="row">
        <div className="col-12">
          <div className="card border-0 shadow-sm rounded-3 overflow-hidden">
            <div className="card-header bg-dark text-white p-3.5 d-flex justify-content-between align-items-center border-0">
              <div className="d-flex align-items-center">
                <Database className="text-warning me-2 w-5 h-5" />
                <h4 className="card-title text-white fs-6 fw-bold mb-0 m-0">MySQL Schema Code Explorer</h4>
              </div>
              <button onClick={handleCopySql} className="btn btn-outline-light btn-sm font-semibold text-[11px] d-inline-flex align-items-center gap-1">
                {copied ? (
                  <>
                    <Check className="w-3.5 h-3.5 text-success" /> Copied!
                  </>
                ) : (
                  <>
                    <Copy className="w-3.5 h-3.5" /> Copy Code
                  </>
                )}
              </button>
            </div>
            <div className="card-body bg-[#1e1e1e] p-0">
              <pre className="text-light p-4 font-mono text-xs overflow-auto m-0" style={{ maxHeight: '280px', lineHeight: '1.6' }}>
                <code>{sqlSchema || '-- SQL Schema is not cached yet.'}</code>
              </pre>
            </div>
          </div>
        </div>
      </div>

    </div>
  );
}
