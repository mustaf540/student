import React, { useState, useEffect } from 'react';
import api from '../utils/api';
import { 
  Settings, 
  RefreshCw, 
  Check, 
  MapPin, 
  Mail, 
  Phone, 
  GraduationCap, 
  ShieldCheck, 
  AlertTriangle 
} from 'lucide-react';

export default function SettingsView() {
  const [loading, setLoading] = useState(true);
  const [saving, setSaving] = useState(false);
  const [resetting, setResetting] = useState(false);
  const [success, setSuccess] = useState<string | null>(null);
  const [errorMsg, setErrorMsg] = useState<string | null>(null);
  const [showResetConfirm, setShowResetConfirm] = useState(false);

  // Academic Settings
  const [settings, setSettings] = useState({
    institutionName: '',
    gradingScale: 'Standard A-F Scale',
    termSemester: '',
    adminEmail: '',
    adminPhone: '',
    address: ''
  });

  const [schemaLimits, setSchemaLimits] = useState<any[]>([]);

  useEffect(() => {
    async function loadSettings() {
      try {
        setLoading(true);
        const { data } = await api.get('/settings');
        setSettings({
          institutionName: data.settings.institutionName || 'Grand Elite Academic University',
          gradingScale: data.settings.gradingScale || 'Standard A-F Scale',
          termSemester: data.settings.termSemester || 'Spring 2026',
          adminEmail: data.settings.adminEmail || 'registrar@academia.edu',
          adminPhone: data.settings.adminPhone || '+1 (555) 777-8899',
          address: data.settings.address || '77 University Blvd, Building B, Registrar Office'
        });

        setSchemaLimits(data.gradingRanges || [
          { grade: 'A', min: 90, max: 100, gpa: 4.0 },
          { grade: 'B', min: 80, max: 89, gpa: 3.0 },
          { grade: 'C', min: 70, max: 79, gpa: 2.0 },
          { grade: 'D', min: 60, max: 69, gpa: 1.0 },
          { grade: 'F', min: 0, max: 59, gpa: 0.0 }
        ]);
      } catch (err) {
        console.error('Failed loading system configurations:', err);
      } finally {
        setLoading(false);
      }
    }
    loadSettings();
  }, []);

  const handleSaveSettings = async (e: React.FormEvent) => {
    e.preventDefault();
    try {
      setSaving(true);
      setSuccess(null);
      setErrorMsg(null);
      await api.post('/settings', { settings });
      setSuccess('Institution profile changes saved successfully.');
      setTimeout(() => setSuccess(null), 4000);
    } catch (err) {
      console.error('Failed saving parameters:', err);
      setErrorMsg('Could not register configuration profile changes.');
    } finally {
      setSaving(false);
    }
  };

  const handleResetDatabase = () => {
    setShowResetConfirm(true);
  };

  const executeReset = async () => {
    try {
      setResetting(true);
      setSuccess(null);
      setErrorMsg(null);
      await api.post('/settings/reset');
      setSuccess('Database was successfully formatted and re-seeded. Reloading core app...');
      setTimeout(() => {
        window.location.reload();
      }, 1500);
    } catch (err) {
      console.error('Failed database wipe operation:', err);
      setErrorMsg('Database format failed on server.');
    } finally {
      setResetting(false);
    }
  };

  if (loading) {
    return (
      <div className="text-center py-5">
        <div className="spinner-border text-primary spinner-border-sm" role="status"></div>
        <p className="text-muted text-xs mt-2 font-monospace">Retrieving settings maps...</p>
      </div>
    );
  }

  return (
    <div className="animate-fade" id="settings-view-module">
      <div className="mb-4">
        <h2 className="fs-3 fw-bold text-dark tracking-tight mb-1">System Administration & Settings</h2>
        <p className="text-muted text-sm mb-0">Configure academic details, look up grading GPA ranges, and reset database configurations.</p>
      </div>

      {success && (
        <div className="alert alert-success d-flex align-items-center mb-4 text-xs font-semibold" role="alert">
          <Check className="me-2 text-success w-4 h-4" />
          <div>{success}</div>
        </div>
      )}

      {errorMsg && (
        <div className="alert alert-danger d-flex align-items-center mb-4 text-xs font-semibold" role="alert">
          <AlertTriangle className="me-2 text-danger w-4 h-4" />
          <div>{errorMsg}</div>
        </div>
      )}

      <div className="row g-4">
        {/* Left column: Profile details */}
        <div className="col-12 col-md-7 col-lg-8">
          <div className="card border-0 shadow-sm rounded-3">
            <div className="card-header bg-white border-0 py-3.5 px-4">
              <h4 className="card-title text-dark fs-5 fw-bold mb-0 m-0">Institution Profile Details</h4>
            </div>
            <form onSubmit={handleSaveSettings}>
              <div className="card-body px-4 py-3">
                <div className="row g-3">
                  {/* Inst name */}
                  <div className="col-12">
                    <label className="form-label text-xs fw-semibold text-muted font-mono mb-1">University / School Name *</label>
                    <input 
                      type="text" 
                      required
                      value={settings.institutionName}
                      onChange={(e) => setSettings({ ...settings, institutionName: e.target.value })}
                      className="form-control text-sm font-semibold"
                    />
                  </div>

                  {/* Term semester */}
                  <div className="col-12 col-md-6">
                    <label className="form-label text-xs fw-semibold text-muted font-mono mb-1">Current Term Semester</label>
                    <input 
                      type="text" 
                      required
                      value={settings.termSemester}
                      onChange={(e) => setSettings({ ...settings, termSemester: e.target.value })}
                      className="form-control text-sm font-mono"
                    />
                  </div>

                  {/* Grade scale type */}
                  <div className="col-12 col-md-6">
                    <label className="form-label text-xs fw-semibold text-muted font-mono mb-1">Active Grading Policy Scale</label>
                    <input 
                      type="text" 
                      disabled
                      value={settings.gradingScale}
                      className="form-control text-sm bg-light text-muted font-mono"
                    />
                  </div>

                  {/* Admin Email */}
                  <div className="col-12 col-md-6">
                    <label className="form-label text-xs fw-semibold text-muted font-mono mb-1">Registrar Contact Email</label>
                    <div className="input-group">
                      <span className="input-group-text bg-light text-muted"><Mail className="w-3.5 h-3.5" /></span>
                      <input 
                        type="email" 
                        required
                        value={settings.adminEmail}
                        onChange={(e) => setSettings({ ...settings, adminEmail: e.target.value })}
                        className="form-control text-sm"
                      />
                    </div>
                  </div>

                  {/* Admin Phone */}
                  <div className="col-12 col-md-6">
                    <label className="form-label text-xs fw-semibold text-muted font-mono mb-1">Registrar Contact Phone</label>
                    <div className="input-group">
                      <span className="input-group-text bg-light text-muted"><Phone className="w-3.5 h-3.5" /></span>
                      <input 
                        type="text" 
                        required
                        value={settings.adminPhone}
                        onChange={(e) => setSettings({ ...settings, adminPhone: e.target.value })}
                        className="form-control text-sm font-mono"
                      />
                    </div>
                  </div>

                  {/* Campus location address */}
                  <div className="col-12">
                    <label className="form-label text-xs fw-semibold text-muted font-mono mb-1">Campus Location Postal Address</label>
                    <div className="input-group">
                      <span className="input-group-text bg-light text-muted"><MapPin className="w-3.5 h-3.5" /></span>
                      <textarea 
                        value={settings.address}
                        onChange={(e) => setSettings({ ...settings, address: e.target.value })}
                        rows={2}
                        className="form-control text-sm"
                      />
                    </div>
                  </div>
                </div>
              </div>

              <div className="card-footer bg-light px-4 py-3 text-end border-0">
                <button type="submit" disabled={saving} className="btn btn-primary text-xs fw-semibold px-4 py-2">
                  {saving ? 'Saving...' : 'Commit Settings Profile'}
                </button>
              </div>
            </form>
          </div>
        </div>

        {/* Right column: grading standard weights & DATABASE WIPE CONTROL */}
        <div className="col-12 col-md-5 col-lg-4">
          
          {/* Grading ranges table */}
          <div className="card border-0 shadow-sm rounded-3 mb-4">
            <div className="card-header bg-white border-0 py-3.5 px-4 d-flex align-items-center">
              <GraduationCap className="text-primary w-5 h-5 me-2" />
              <h4 className="card-title text-dark fs-6 fw-bold mb-0 m-0">Dynamic Grade Weights</h4>
            </div>
            <div className="table-responsive border-y p-0">
              <table className="table align-middle table-sm mb-0 text-xs">
                <thead className="table-light text-muted font-mono uppercase text-[9.5px]">
                  <tr>
                    <th scope="col" className="ps-3">Grade Band</th>
                    <th scope="col">Min Score</th>
                    <th scope="col">Max Score</th>
                    <th scope="col" className="pe-3 text-end">Equivalent GPA</th>
                  </tr>
                </thead>
                <tbody className="font-mono">
                  {schemaLimits.map((r, index) => (
                    <tr key={index}>
                      <td className="ps-3">
                        <span className={`badge ${
                          r.grade === 'A' 
                            ? 'bg-success' 
                            : r.grade === 'B' 
                              ? 'bg-primary' 
                              : r.grade === 'F' 
                                ? 'bg-danger' 
                                : 'bg-secondary'
                        } font-mono font-bold text-xs`}>
                          {r.grade}
                        </span>
                      </td>
                      <td>{r.min}%</td>
                      <td>{r.max}%</td>
                      <td className="pe-3 text-end text-blue-600 fw-bold">{r.gpa.toFixed(1)}</td>
                    </tr>
                  ))}
                </tbody>
              </table>
            </div>
            <div className="card-footer bg-transparent border-0 text-center py-2">
              <span className="text-[10px] text-muted font-sans font-medium">Standards configured on servers</span>
            </div>
          </div>

          {/* CRITICAL FORMAT TOOLBAR */}
          <div className="card border-0 shadow-sm rounded-3 bg-red-50 border border-red-200">
            <div className="card-body p-4 text-xs">
              <div className="d-flex align-items-center mb-2.5 text-danger gap-2">
                <AlertTriangle className="w-5 h-5 animate-bounce" />
                <h4 className="fs-6 fw-extrabold text-[#7f1d1d] m-0 font-display">System Recovery & Format</h4>
              </div>
              <p className="text-red-900 mb-3.5 leading-relaxed font-semibold">
                Running in test environments? Resetting active catalogs formats and re-populates pristine student registers, attendance cards, classes and exam marks immediately!
              </p>
              <button 
                onClick={handleResetDatabase} 
                disabled={resetting} 
                className="btn btn-danger btn-sm w-full font-bold uppercase text-[10.5px] py-2 tracking-wide font-mono d-flex align-items-center justify-content-center gap-1.5"
                id="reset-db-btn"
              >
                <RefreshCw className={`w-3.5 h-3.5 ${resetting ? 'animate-spin' : ''}`} /> {resetting ? 'Restoring defaults...' : 'Format & Seed Database'}
              </button>
            </div>
          </div>
        </div>
      </div>

      {/* Reset Database Confirmation Modal */}
      {showResetConfirm && (
        <div className="modal show d-block bg-dark bg-opacity-50" tabIndex={-1} style={{ zIndex: 1060 }}>
          <div className="modal-dialog modal-dialog-centered" style={{ maxWidth: '440px' }}>
            <div className="modal-content border-0 shadow">
              <div className="modal-header bg-danger text-white py-2.5">
                <h5 className="modal-title fw-bold text-xs tracking-wider uppercase font-mono m-0">Confirm Database Format</h5>
                <button type="button" onClick={() => setShowResetConfirm(false)} className="btn-close btn-close-white" aria-label="Close"></button>
              </div>
              <div className="modal-body p-4 text-center text-dark">
                <AlertTriangle className="w-12 h-12 text-danger mx-auto mb-3 animate-pulse" />
                <h6 className="fw-bold text-danger mb-2">SYSTEM recovery & FORMAT?</h6>
                <p className="text-secondary text-xs leading-normal mb-0 font-medium">
                  CRITICAL WARNING: This operation will format and wipe ALL active student directories, class cohorts, attendance records, and grades, resetting back to the pristine default academic mock lists.
                </p>
              </div>
              <div className="modal-footer bg-light p-2.5 d-flex justify-content-end gap-2">
                <button type="button" onClick={() => setShowResetConfirm(false)} className="btn btn-secondary text-xs fw-semibold px-3 py-1.5">
                  Cancel
                </button>
                <button 
                  type="button" 
                  onClick={async () => {
                    setShowResetConfirm(false);
                    await executeReset();
                  }} 
                  className="btn btn-danger text-xs fw-semibold px-3 py-1.5 font-mono"
                >
                  YES, WIPE & RE-SEED
                </button>
              </div>
            </div>
          </div>
        </div>
      )}
    </div>
  );
}
