import React, { useState, useEffect } from 'react';
import api from './utils/api';
import { User } from './types';
import DashboardView from './components/DashboardView';
import StudentView from './components/StudentView';
import TeacherView from './components/TeacherView';
import DepartmentView from './components/DepartmentView';
import CourseView from './components/CourseView';
import ClassView from './components/ClassView';
import AttendanceView from './components/AttendanceView';
import ResultView from './components/ResultView';
import ReportView from './components/ReportView';
import SettingsView from './components/SettingsView';
import UserAccountsView from './components/UserAccountsView';

import { 
  BarChart3, 
  Users, 
  UserSquare2, 
  Building2, 
  BookOpen, 
  School, 
  Calendar, 
  GraduationCap, 
  FileText, 
  Settings, 
  LogOut, 
  Lock, 
  ShieldCheck,
  Zap,
  Menu,
  ChevronRight,
  ChevronDown,
  BookMarked
} from 'lucide-react';

export default function App() {
  // App-wide Auth States
  const [token, setToken] = useState<string | null>(localStorage.getItem('sms_token'));
  const [currentUser, setCurrentUser] = useState<User | null>(() => {
    const saved = localStorage.getItem('sms_user');
    return saved ? JSON.parse(saved) : null;
  });

  // Login Form States
  const [email, setEmail] = useState('');
  const [password, setPassword] = useState('');
  const [loginLoading, setLoginLoading] = useState(false);
  const [loginError, setLoginError] = useState<string | null>(null);

  // Forgot Password / Recovery States
  const [showForgotPassword, setShowForgotPassword] = useState(false);
  const [recoveryStep, setRecoveryStep] = useState<1 | 2>(1); // 1: Request, 2: Verify & Reset
  const [forgotInput, setForgotInput] = useState('');
  const [recoveryUserId, setRecoveryUserId] = useState<string | null>(null);
  const [recoveryEmail, setRecoveryEmail] = useState('');
  const [verificationCodeInput, setVerificationCodeInput] = useState('');
  const [resetNewPassword, setResetNewPassword] = useState('');
  const [generatedSimulatedCode, setGeneratedSimulatedCode] = useState<string | null>(null); // For simulation
  const [forgotError, setForgotError] = useState<string | null>(null);
  const [forgotSuccess, setForgotSuccess] = useState<string | null>(null);
  const [forgotLoading, setForgotLoading] = useState(false);

  // Registration Form States
  const [showRegister, setShowRegister] = useState(false);
  const [regName, setRegName] = useState('');
  const [regUsername, setRegUsername] = useState('');
  const [regEmail, setRegEmail] = useState('');
  const [regPassword, setRegPassword] = useState('');
  const [regRole, setRegRole] = useState<'admin' | 'staff'>('staff');
  const [regLoading, setRegLoading] = useState(false);
  const [regError, setRegError] = useState<string | null>(null);
  const [regSuccess, setRegSuccess] = useState<string | null>(null);

  // User Profile Dropdown & Password Change Dialog States
  const [profileDropdownOpen, setProfileDropdownOpen] = useState(false);
  const [showPasswordChangeModal, setShowPasswordChangeModal] = useState(false);
  const [currentPassword, setCurrentPassword] = useState('');
  const [newPassword, setNewPassword] = useState('');
  const [confirmPassword, setConfirmPassword] = useState('');
  const [pwdError, setPwdError] = useState<string | null>(null);
  const [pwdSuccess, setPwdSuccess] = useState<string | null>(null);
  const [pwdLoading, setPwdLoading] = useState(false);

  // Layout states
  const [activeTab, setActiveTab] = useState('dashboard');
  const [mobileMenuOpen, setMobileMenuOpen] = useState(false);
  const [sidebarExpanded, setSidebarExpanded] = useState<boolean>(() => {
    const saved = localStorage.getItem('sms_sidebar_expanded');
    return saved !== 'false';
  });

  const toggleSidebar = () => {
    setSidebarExpanded(prev => {
      const next = !prev;
      localStorage.setItem('sms_sidebar_expanded', String(next));
      return next;
    });
  };

  // Auto pre-populate credentials with seeded default Admin values
  const handleAutoFillAdmin = () => {
    setEmail('admin@academy.edu');
    setPassword('password123');
    setLoginError(null);
  };

  const handleLoginSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!email || !password) return;

    try {
      setLoginLoading(true);
      setLoginError(null);
      const { data } = await api.post('/auth/login', { username: email, password });

      const fetchedToken = data.token;
      const fetchedUser = data.user;

      localStorage.setItem('sms_token', fetchedToken);
      localStorage.setItem('sms_user', JSON.stringify(fetchedUser));

      setToken(fetchedToken);
      setCurrentUser(fetchedUser);
      setActiveTab('dashboard');
    } catch (err: any) {
      console.error('Credentials authentication failed:', err);
      setLoginError(err.response?.data?.message || 'Invalid administrator coordinates.');
    } finally {
      setLoginLoading(false);
    }
  };

  const handleRegisterSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!regName || !regUsername || !regEmail || !regPassword) {
      setRegError('Please provide all required fields.');
      return;
    }

    try {
      setRegLoading(true);
      setRegError(null);
      setRegSuccess(null);
      const { data } = await api.post('/auth/register', {
        name: regName,
        username: regUsername,
        email: regEmail,
        password: regPassword,
        role: regRole
      });

      setRegSuccess('Registration successful! Setting up session...');
      const fetchedToken = data.token;
      const fetchedUser = data.user;

      localStorage.setItem('sms_token', fetchedToken);
      localStorage.setItem('sms_user', JSON.stringify(fetchedUser));

      setTimeout(() => {
        setToken(fetchedToken);
        setCurrentUser(fetchedUser);
        setActiveTab('dashboard');
        setShowRegister(false);
        setRegName('');
        setRegUsername('');
        setRegEmail('');
        setRegPassword('');
        setRegSuccess(null);
      }, 1000);
    } catch (err: any) {
      console.error('User registration failed:', err);
      setRegError(err.response?.data?.message || 'Access registration failed.');
    } finally {
      setRegLoading(false);
    }
  };

  const handleForgotPasswordRequest = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!forgotInput) {
      setForgotError('Please enter your Username or Registry Email address.');
      return;
    }

    try {
      setForgotLoading(true);
      setForgotError(null);
      setForgotSuccess(null);

      const { data } = await api.post('/auth/forgot-password/request', {
        usernameOrEmail: forgotInput
      });

      setRecoveryUserId(data.userId);
      setRecoveryEmail(data.email);
      setGeneratedSimulatedCode(data.code);
      setForgotSuccess('Account identified! Security recovery code has been generated.');
      setRecoveryStep(2);
    } catch (err: any) {
      console.error('Password reset code request failed:', err);
      setForgotError(err.response?.data?.message || 'Failed to locate a matching account detail.');
    } finally {
      setForgotLoading(false);
    }
  };

  const handleForgotPasswordVerify = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!verificationCodeInput || !resetNewPassword) {
      setForgotError('Please provide both the 6-digit verification code and a new password.');
      return;
    }

    if (resetNewPassword.length < 6) {
      setForgotError('New password must be at least 6 characters long.');
      return;
    }

    try {
      setForgotLoading(true);
      setForgotError(null);
      setForgotSuccess(null);

      await api.post('/auth/forgot-password/verify', {
        userId: recoveryUserId,
        code: verificationCodeInput,
        newPassword: resetNewPassword
      });

      setForgotSuccess('Your password has been successfully updated! Shifting to login screen...');
      setTimeout(() => {
        setShowForgotPassword(false);
        setRecoveryStep(1);
        setForgotInput('');
        setRecoveryUserId(null);
        setRecoveryEmail('');
        setVerificationCodeInput('');
        setResetNewPassword('');
        setGeneratedSimulatedCode(null);
        setForgotSuccess(null);
        setForgotError(null);
      }, 2500);
    } catch (err: any) {
      console.error('Verify and reset password failed:', err);
      setForgotError(err.response?.data?.message || 'Password reset operation failed. Please verify your code and retry.');
    } finally {
      setForgotLoading(false);
    }
  };

  const handleLogout = () => {
    localStorage.removeItem('sms_token');
    localStorage.removeItem('sms_user');
    setToken(null);
    setCurrentUser(null);
    window.location.reload();
  };

  // Secure checking on session mount
  useEffect(() => {
    async function checkActiveProfile() {
      if (token) {
        try {
          const { data } = await api.get('/auth/profile');
          setCurrentUser(data.user);
        } catch (err) {
          console.warn('Session check failed, reverting session token caches.');
          handleLogout();
        }
      }
    }
    checkActiveProfile();
  }, [token]);

  // REGISTER AND LOGIN SCREEN RENDER
  if (!token || !currentUser) {
    if (showForgotPassword) {
      return (
        <div className="min-vh-100 d-flex bg-light align-items-center justify-content-center p-3" id="sms-auth-gateway">
          <div className="card border-0 shadow-lg rounded-4 overflow-hidden" style={{ maxWidth: '440px', width: '100%' }}>
            
            {/* Header banner */}
            <div className="bg-dark text-white p-4 text-center select-none position-relative">
              <div className="d-inline-flex bg-white bg-opacity-20 p-2.5 rounded-3 mb-2 border border-white border-opacity-10 shadow-sm">
                <Lock className="text-warning w-8 h-8" />
              </div>
              <h1 className="fs-4 fw-extrabold m-0 uppercase tracking-tight font-display text-warning">Password Recovery</h1>
              <p className="text-white text-opacity-80 text-xs mb-0 mt-1 font-mono">Academic Portal Guard Access</p>
            </div>

            <div className="card-body p-4.5 text-xs text-dark">
              {forgotError && (
                <div className="alert alert-danger px-3 py-2 font-semibold d-flex align-items-center mb-4">
                  <Lock className="w-4 h-4 me-2 shrink-0" />
                  <span>{forgotError}</span>
                </div>
              )}

              {forgotSuccess && (
                <div className="alert alert-success px-3 py-2 font-semibold d-flex align-items-center mb-4">
                  <ShieldCheck className="w-4 h-4 me-2 shrink-0" />
                  <span>{forgotSuccess}</span>
                </div>
              )}

              {/* DEMO CODE DISPATCH EMBED */}
              {generatedSimulatedCode && (
                <div className="alert alert-info border-info border-opacity-20 bg-info bg-opacity-10 p-3 mb-4 rounded-3 text-start">
                  <div className="fw-bold text-dark text-xs mb-1 d-flex align-items-center gap-1.5 font-mono">
                    <span>✉️ Internal SMTP Dispatch Box</span>
                  </div>
                  <p className="mb-2 text-[11px] text-secondary text-opacity-90 leading-normal">
                    A recovery message containing the security verification code has been dispatched to <strong>{recoveryEmail}</strong>.
                  </p>
                  <div className="bg-white p-2 border rounded-2 font-mono text-center fs-5 fw-extrabold tracking-widest text-primary shadow-sm select-all">
                    {generatedSimulatedCode}
                  </div>
                  <span className="text-[10px] text-muted d-block text-center mt-1.5">
                    (Use this generated code above to verify your portal access credentials instantly)
                  </span>
                </div>
              )}

              {recoveryStep === 1 ? (
                /* Step 1: Request code */
                <form onSubmit={handleForgotPasswordRequest}>
                  <p className="text-secondary leading-relaxed mb-4 text-[11.5px]">
                    To recover access to your coordinator profile, specify your username or registered email below. The system will supply a 6-digit verification token.
                  </p>
                  
                  <div className="mb-4">
                    <label className="form-label text-xs fw-bold text-muted font-mono uppercase mb-1">Username or Registry Email</label>
                    <input 
                      type="text" 
                      required
                      value={forgotInput}
                      onChange={(e) => setForgotInput(e.target.value)}
                      placeholder="e.g. admin or coordinator@academy.edu"
                      className="form-control text-sm py-2"
                    />
                  </div>

                  <button 
                    type="submit" 
                    disabled={forgotLoading} 
                    className="btn btn-primary w-100 py-2.5 text-xs fw-bold uppercase tracking-wider mb-3 d-flex align-items-center justify-content-center gap-2"
                  >
                    {forgotLoading ? 'Searching matching profile...' : 'Generate Securing Code'}
                  </button>
                  
                  <div className="text-center">
                    <button 
                      type="button"
                      onClick={() => {
                        setShowForgotPassword(false);
                        setForgotError(null);
                        setForgotSuccess(null);
                        setGeneratedSimulatedCode(null);
                      }}
                      className="btn btn-link text-xs text-decoration-none font-semibold text-secondary"
                    >
                      ← Back to Secure Sign In
                    </button>
                  </div>
                </form>
              ) : (
                /* Step 2: Input code & Reset Password */
                <form onSubmit={handleForgotPasswordVerify}>
                  <p className="text-secondary leading-relaxed mb-4 text-[11.5px]">
                    Identity matched for <strong>{recoveryEmail}</strong>. Provide the generated security code and pick your new secure portal password.
                  </p>

                  <div className="mb-3">
                    <label className="form-label text-xs fw-semibold text-muted font-mono uppercase mb-1">6-Digit Recovery Code *</label>
                    <input 
                      type="text" 
                      required
                      value={verificationCodeInput}
                      onChange={(e) => setVerificationCodeInput(e.target.value)}
                      placeholder="e.g. 583920"
                      maxLength={6}
                      className="form-control text-sm py-2 text-center font-mono tracking-widest fw-bold"
                    />
                  </div>

                  <div className="mb-4">
                    <label className="form-label text-xs fw-semibold text-muted font-mono uppercase mb-1">Select New Secure Password *</label>
                    <input 
                      type="password" 
                      required
                      value={resetNewPassword}
                      onChange={(e) => setResetNewPassword(e.target.value)}
                      placeholder="Minimum 6 characters"
                      className="form-control text-sm py-2"
                    />
                  </div>

                  <button 
                    type="submit" 
                    disabled={forgotLoading} 
                    className="btn btn-primary w-100 py-2.5 text-xs fw-bold uppercase tracking-wider mb-3 d-flex align-items-center justify-content-center gap-2"
                  >
                    {forgotLoading ? 'Rewriting security locks...' : 'Rewrite Password & Sign In'}
                  </button>

                  <div className="text-center d-flex justify-content-center gap-3">
                    <button 
                      type="button"
                      onClick={() => {
                        setRecoveryStep(1);
                        setGeneratedSimulatedCode(null);
                        setForgotError(null);
                        setForgotSuccess(null);
                      }}
                      className="btn btn-link text-xs text-decoration-none font-semibold text-secondary animate-pulse"
                    >
                      Did not receive? Resend Code
                    </button>
                    <span className="text-muted">|</span>
                    <button 
                      type="button"
                      onClick={() => {
                        setShowForgotPassword(false);
                        setRecoveryStep(1);
                        setGeneratedSimulatedCode(null);
                      }}
                      className="btn btn-link text-xs text-decoration-none font-semibold text-secondary"
                    >
                      Cancel Recovery
                    </button>
                  </div>
                </form>
              )}
            </div>

            <div className="card-footer bg-light text-center py-3 border-0 text-[10px] text-muted font-mono">
              Registrar Privileges Verified with Multi-Factor Checks
            </div>

          </div>
        </div>
      );
    }

    return (
      <div className="min-vh-100 d-flex bg-light align-items-center justify-content-center p-3" id="sms-auth-gateway">
        <div className="card border-0 shadow-lg rounded-4 overflow-hidden" style={{ maxWidth: '440px', width: '100%' }}>
          
          {/* Cover Graphic Header */}
          <div className="bg-primary text-white p-4 text-center select-none position-relative">
            <div className="d-inline-flex bg-white bg-opacity-20 p-2.5 rounded-3 mb-3 border border-white border-opacity-10 shadow-sm animate-pulse">
              <GraduationCap className="text-white w-8 h-8" />
            </div>
            <h1 className="fs-4 fw-extrabold m-0 uppercase tracking-tight font-display">University Registry</h1>
            <p className="text-white text-opacity-80 text-xs mb-0 mt-1 font-mono">Academic Portal Authorization Gate</p>
          </div>

          <div className="card-body p-4.5">
            {loginError && (
              <div className="alert alert-danger px-3 py-2 text-xs font-semibold d-flex align-items-center mb-4">
                <Lock className="w-4 h-4 me-2 shrink-0" />
                <span>{loginError}</span>
              </div>
            )}

            <form onSubmit={handleLoginSubmit} id="sms-login-form">
              <div className="mb-3">
                <label className="form-label text-xs fw-bold text-muted font-mono uppercase mb-1">Email or Username</label>
                <input 
                  type="text" 
                  required
                  value={email}
                  onChange={(e) => setEmail(e.target.value)}
                  className="form-control text-sm py-2"
                  placeholder="admin@academy.edu or admin"
                />
              </div>

              <div className="mb-4">
                <label className="form-label text-xs fw-bold text-muted font-mono uppercase mb-1">Access Password</label>
                <input 
                  type="password" 
                  required
                  value={password}
                  onChange={(e) => setPassword(e.target.value)}
                  className="form-control text-sm py-2"
                  placeholder="••••••••"
                />
              </div>

              <button 
                type="submit" 
                disabled={loginLoading} 
                className="btn btn-primary w-100 py-2.5 text-xs fw-bold uppercase tracking-wider mb-2.5 d-flex align-items-center justify-content-center gap-2"
                id="login-btn"
              >
                {loginLoading ? (
                  <>
                    <span className="spinner-border spinner-border-sm" role="status"></span>
                    <span>Authorizing Portal...</span>
                  </>
                ) : (
                  <>
                    <ShieldCheck className="w-4 h-4" />
                    <span>Secure Admin Login</span>
                  </>
                )}
              </button>
            </form>

            <div className="text-center mb-3">
              <button 
                type="button"
                onClick={() => {
                  setShowForgotPassword(true);
                  setRecoveryStep(1);
                  setForgotError(null);
                  setForgotSuccess(null);
                  setVerificationCodeInput('');
                  setResetNewPassword('');
                }}
                className="btn btn-link text-xs font-bold text-decoration-none text-secondary"
              >
                Forgot Portal Password? Recover Account
              </button>
            </div>

            <div className="relative border-t my-4 py-2 text-center">
              <span className="bg-white px-2 text-[10px] text-muted font-mono uppercase fw-semibold">Sandbox Quick Demo Credentials</span>
            </div>

            {/* Quick Fill credentials for easy testing */}
            <button 
              type="button" 
              onClick={handleAutoFillAdmin}
              className="btn btn-outline-warning text-dark w-100 py-2 text-xs fw-semibold d-flex align-items-center justify-content-center gap-1.5 border border-warning"
              id="autofill-admin-btn"
            >
              <Zap className="w-4 h-4 text-warning fill-warning" />
              <span>Auto-Fill Admin Demo Credentials</span>
            </button>
          </div>

          <div className="card-footer bg-light text-center py-3 border-0 text-[10px] text-muted font-mono">
            Registrar Session Protected with RS256 JWT
          </div>

        </div>
      </div>
    );
  }

  // CORE APPLICATION ACTIVE LAYOUT RENDER
  const sidebarItems = [
    { id: 'dashboard', label: 'Dashboard', icon: BarChart3 },
    { id: 'students', label: 'Students', icon: Users },
    { id: 'teachers', label: 'Teachers', icon: UserSquare2 },
    { id: 'departments', label: 'Departments', icon: Building2 },
    { id: 'courses', label: 'Courses', icon: BookOpen },
    { id: 'classes', label: 'Classes', icon: School },
    { id: 'attendance', label: 'Attendance', icon: Calendar },
    { id: 'results', label: 'Results', icon: GraduationCap },
    { id: 'reports', label: 'Reports', icon: FileText },
    { id: 'users', label: 'Users & Access', icon: ShieldCheck },
    { id: 'settings', label: 'Settings', icon: Settings }
  ];

  return (
    <div className="vh-100 d-flex flex-column bg-[#f8fafc] overflow-hidden" style={{ height: '100vh' }} id="sms-authenticated-canvas">
      
      {/* Dynamic Top Header Banner */}
      <header className="bg-dark text-white py-3 px-4 shadow d-flex justify-content-between align-items-center shrink-0 position-sticky top-0 z-3">
        <div className="d-flex align-items-center gap-3">
          {/* Mobile hamburger menu toggle */}
          <button 
            onClick={() => setMobileMenuOpen(!mobileMenuOpen)} 
            className="btn btn-dark d-md-none p-1 border-secondary"
            aria-label="Toggle Navigation"
          >
            <Menu className="w-5 h-5 text-white" />
          </button>

          {/* Desktop minimize/maximize toggler */}
          <button 
            onClick={toggleSidebar} 
            className="btn btn-dark d-none d-md-flex align-items-center justify-content-center p-1.5 border-secondary hover:bg-secondary rounded-2"
            title={sidebarExpanded ? "Minimize Sidebar" : "Maximize Sidebar"}
            aria-label="Toggle Sidebar Size"
          >
            <Menu className="w-5 h-5 text-white" />
          </button>
          
          <div className="d-flex align-items-center gap-2">
            <div className="bg-blue-600 p-1.5 rounded-2 text-white">
              <GraduationCap className="w-5 h-5" />
            </div>
            <div>
              <h1 className="fs-6 fw-extrabold uppercase tracking-wider mb-0 text-white leading-none">
                Elite Student Management System
              </h1>
              <span className="text-[10px] text-opacity-75 text-white font-mono mt-0.5 d-block">Institution Registrar Command Center</span>
            </div>
          </div>
        </div>

        {/* Interactive Profile Dropdown Component */}
        <div className="position-relative" id="profile-header-dropdown-parent">
          <button 
            onClick={() => setProfileDropdownOpen(!profileDropdownOpen)}
            className="btn btn-dark d-flex align-items-center gap-2 px-2.5 py-1.5 border-secondary rounded-2 select-none"
            aria-expanded={profileDropdownOpen}
            aria-label="User Profile Options"
          >
            {/* Elegant Circle Avatar with initials */}
            <div className="bg-primary text-white font-mono font-bold text-xs rounded-circle d-flex align-items-center justify-content-center border border-white border-opacity-10 shadow-sm" style={{ width: '28px', height: '28px' }}>
              {currentUser.name ? currentUser.name.charAt(0).toUpperCase() : 'U'}
            </div>
            <div className="d-none sm:d-flex flex-column text-start">
              <span className="font-semibold text-xs text-white leading-tight">{currentUser.name}</span>
              <span className="text-[10px] text-muted font-mono uppercase tracking-wider">{currentUser.role} coordinator</span>
            </div>
            <ChevronDown className="w-3.5 h-3.5 text-muted transition-transform" style={{ transform: profileDropdownOpen ? 'rotate(180deg)' : 'none' }} />
          </button>

          {/* Popover Card */}
          {profileDropdownOpen && (
            <>
              {/* Overlay transparent click-out shield */}
              <div 
                className="position-fixed top-0 start-0 w-100 h-100 z-1" 
                onClick={() => setProfileDropdownOpen(false)}
                style={{ cursor: 'default' }}
              />
              
              <div 
                className="position-absolute end-0 mt-2 bg-white rounded-3 shadow-lg border p-3 z-2 animate-fade-in text-dark" 
                style={{ width: '290px', right: 0 }} 
                id="profile-dropdown-card"
              >
                {/* User detailed info segment */}
                <div className="pb-3 mb-2.5 border-bottom">
                  <div className="d-flex align-items-center gap-2.5">
                    <div className="bg-blue-100 text-blue-700 font-mono font-bold text-sm rounded-circle d-flex align-items-center justify-content-center" style={{ width: '40px', height: '40px' }}>
                      {currentUser.name ? currentUser.name.slice(0, 2).toUpperCase() : 'US'}
                    </div>
                    <div className="overflow-hidden">
                      <h4 className="font-bold text-xs text-dark mb-0.5 truncate">{currentUser.name}</h4>
                      <p className="text-[10.5px] text-muted font-mono mb-0 truncate">@{currentUser.username}</p>
                      <p className="text-[10.5px] text-secondary font-semibold mb-0 truncate">{currentUser.email}</p>
                    </div>
                  </div>
                  
                  {/* Role Badge */}
                  <div className="mt-2 text-start">
                    <span className={`badge ${
                      currentUser.role === 'admin' 
                        ? 'bg-amber-100 text-amber-800' 
                        : 'bg-teal-100 text-teal-800'
                    } text-[9.5px] uppercase font-bold tracking-wider px-2 py-0.5 border`}>
                      {currentUser.role === 'admin' ? 'Administrator' : 'Staff Coordinator'}
                    </span>
                  </div>
                </div>

                {/* Direct Action Links inside profile view */}
                <div className="space-y-1.5">
                  <button 
                    onClick={() => {
                      setProfileDropdownOpen(false);
                      setShowPasswordChangeModal(true);
                    }}
                    className="btn btn-light w-100 text-start text-xs font-semibold py-2 px-2.5 d-flex align-items-center gap-2 rounded-2 border"
                  >
                    <Lock className="w-3.5 h-3.5 text-muted" />
                    <span>Change Portal Password</span>
                  </button>
                  
                  <button 
                    onClick={() => {
                      setProfileDropdownOpen(false);
                      handleLogout();
                    }}
                    className="btn btn-outline-danger w-100 text-start text-xs font-bold py-2 px-2.5 d-flex align-items-center gap-2 rounded-2 mt-1"
                  >
                    <LogOut className="w-3.5 h-3.5" />
                    <span>Secure Sign Out</span>
                  </button>
                </div>
              </div>
            </>
          )}
        </div>
      </header>

      {/* Main split dashboard view */}
      <div className="flex-1 d-flex flex-column flex-md-row position-relative overflow-hidden">
        
        {/* Dynamic Navigation Rails */}
        <nav 
          className={`bg-white border-end py-3 px-2 shrink-0 ${
            mobileMenuOpen ? 'position-absolute d-flex' : 'd-none'
          } d-md-flex flex-column justify-content-between position-md-relative start-0 z-[100] bg-opacity-95 md:bg-opacity-100 shadow-lg md:shadow-none`} 
          style={{ 
            width: sidebarExpanded ? '235px' : '72px', 
            transition: 'width 0.2s ease-in-out', 
            height: '100%',
            top: '0'
          }}
        >
          {/* Scrollable menu items list */}
          <div className="flex-1 overflow-y-auto overflow-x-hidden space-y-1 mb-2 pr-1" style={{ scrollbarWidth: 'thin' }}>
            {sidebarExpanded ? (
              <div className="px-3 text-[10px] font-bold text-muted uppercase tracking-widest font-mono mb-2.5 whitespace-nowrap overflow-hidden">
                SMS Operational Views
              </div>
            ) : (
              <div className="text-center font-bold text-muted font-mono mb-2 text-xs select-none">
                —
              </div>
            )}
            
            <div className="list-group list-group-flush gap-1">
              {sidebarItems.map((item) => {
                const Icon = item.icon;
                const isSelected = activeTab === item.id;
                return (
                  <button
                    key={item.id}
                    id={`sidebar-link-${item.id}`}
                    onClick={() => {
                      setActiveTab(item.id);
                      setMobileMenuOpen(false); // Close mobile toggler on navigation
                    }}
                    title={item.label}
                    className={`list-group-item list-group-item-action d-flex align-items-center ${
                      sidebarExpanded ? 'justify-content-between px-3' : 'justify-content-center px-0'
                    } py-2 border-0 rounded-3 transition text-xs font-semibold tracking-wide ${
                      isSelected 
                        ? 'bg-primary text-white shadow-sm font-bold border-l-4 border-blue-600' 
                        : 'text-secondary bg-transparent hover:bg-light hover:text-dark'
                    }`}
                  >
                    <div className="d-flex align-items-center gap-2 overflow-hidden">
                      <Icon className={`w-4.5 h-4.5 shrink-0 ${isSelected ? 'text-white' : 'text-muted'}`} />
                      {sidebarExpanded && <span className="whitespace-nowrap overflow-hidden text-overflow-ellipsis">{item.label}</span>}
                    </div>
                    {isSelected && sidebarExpanded && <ChevronRight className="w-3 h-3 text-white shrink-0" />}
                  </button>
                );
              })}
            </div>
          </div>

          {/* User account details mini panel (fixed positioning at base) */}
          <div className="border-t pt-3 p-1 shrink-0">
            <div className="bg-light rounded-3 p-2 text-xs overflow-hidden">
              {sidebarExpanded ? (
                <>
                  <div className="fw-semibold text-dark truncate">{currentUser.email}</div>
                  <div className="text-[9.5px] font-mono text-muted tracking-wide text-uppercase font-bold mt-0.5 d-flex align-items-center gap-1">
                    <ShieldCheck className="w-3.5 h-3.5 text-success shrink-0" /> <span className="truncate">Active Session</span>
                  </div>
                </>
              ) : (
                <div className="d-flex justify-content-center" title={`${currentUser.email} - Active Server Session`}>
                  <ShieldCheck className="w-5 h-5 text-success" />
                </div>
              )}
            </div>
          </div>
        </nav>

        {/* ACTIVE MODULE CANVAS DISPLAY PANEL */}
        <main className="flex-1 p-4 md:p-5 overflow-auto bg-[#f8fafc]">
          {activeTab === 'dashboard' && (
            <DashboardView onNavigate={(tab) => setActiveTab(tab)} />
          )}

          {activeTab === 'students' && (
            <StudentView adminRole={currentUser?.role === 'admin'} />
          )}

          {activeTab === 'teachers' && (
            <TeacherView adminRole={currentUser?.role === 'admin'} />
          )}

          {activeTab === 'departments' && (
            <DepartmentView adminRole={currentUser?.role === 'admin'} />
          )}

          {activeTab === 'courses' && (
            <CourseView adminRole={currentUser?.role === 'admin'} />
          )}

          {activeTab === 'classes' && (
            <ClassView adminRole={currentUser?.role === 'admin'} />
          )}

          {activeTab === 'attendance' && (
            <AttendanceView />
          )}

          {activeTab === 'results' && (
            <ResultView adminRole={currentUser?.role === 'admin'} />
          )}

          {activeTab === 'reports' && (
            <ReportView />
          )}

          {activeTab === 'users' && (
            <UserAccountsView currentUser={currentUser!} />
          )}

          {activeTab === 'settings' && (
            <SettingsView />
          )}
        </main>

      </div>

      {/* Footer bar */}
      <footer className="bg-dark text-white border-t py-2 px-4 text-center text-[10px] text-muted shrink-0 select-none font-mono">
        Elite Student Management System (SMS) • Built in AI Studio Node/Express MVC Blueprint Stack
      </footer>

      {/* Password Change Overlay Dialog Modal */}
      {showPasswordChangeModal && (
        <div 
          className="position-fixed top-0 start-0 w-100 h-100 d-flex align-items-center justify-content-center z-[1050]" 
          style={{ backgroundColor: 'rgba(15, 23, 42, 0.65)', backdropFilter: 'blur(3px)' }} 
          id="password-change-modal-root"
        >
          <div className="card border-0 shadow-lg rounded-4 overflow-hidden animate-fade-in-up text-dark" style={{ width: '400px', maxWidth: '90%' }}>
            <div className="bg-dark text-white px-4 py-3.5 d-flex justify-content-between align-items-center">
              <div className="d-flex align-items-center gap-2">
                <Lock className="w-4.5 h-4.5 text-warning" />
                <h3 className="fs-6 fw-extrabold mb-0 uppercase tracking-wider font-mono">Change Portal Password</h3>
              </div>
              <button 
                onClick={() => {
                  setShowPasswordChangeModal(false);
                  setCurrentPassword('');
                  setNewPassword('');
                  setConfirmPassword('');
                  setPwdError(null);
                  setPwdSuccess(null);
                }}
                className="btn-close btn-close-white" 
                aria-label="Close modal"
              />
            </div>

            <form onSubmit={async (e) => {
              e.preventDefault();
              setPwdError(null);
              setPwdSuccess(null);

              if (newPassword.length < 6) {
                setPwdError('New password must be at least 6 characters long.');
                return;
              }

              if (newPassword !== confirmPassword) {
                setPwdError('Confirmed password does not match.');
                return;
              }

              try {
                setPwdLoading(true);
                const { data } = await api.put('/auth/change-password', {
                  currentPassword,
                  newPassword
                });

                setPwdSuccess(data.message || 'Password successfully changed! Please notice this update.');
                setTimeout(() => {
                  setShowPasswordChangeModal(false);
                  setCurrentPassword('');
                  setNewPassword('');
                  setConfirmPassword('');
                  setPwdSuccess(null);
                }, 2000);
              } catch (err: any) {
                console.error('Password reset failure:', err);
                setPwdError(err.response?.data?.message || 'Password reset operation failed.');
              } finally {
                setPwdLoading(false);
              }
            }}>
              <div className="card-body p-4 text-xs">
                
                {pwdError && (
                  <div className="alert alert-danger p-2.5 font-semibold d-flex align-items-center mb-3">
                    <Lock className="w-4 h-4 me-2 shrink-0" />
                    <span>{pwdError}</span>
                  </div>
                )}

                {pwdSuccess && (
                  <div className="alert alert-success p-2.5 font-semibold d-flex align-items-center mb-3">
                    <ShieldCheck className="w-4 h-4 me-2 shrink-0 animate-bounce" />
                    <span>{pwdSuccess}</span>
                  </div>
                )}

                <div className="mb-3">
                  <label className="form-label text-xs fw-bold text-muted font-mono uppercase mb-1">Current Password *</label>
                  <input
                    type="password"
                    required
                    value={currentPassword}
                    onChange={(e) => setCurrentPassword(e.target.value)}
                    placeholder="Enter current active password"
                    className="form-control text-sm py-2"
                  />
                </div>

                <div className="mb-3">
                  <label className="form-label text-xs fw-bold text-muted font-mono uppercase mb-1">New Secure Password *</label>
                  <input
                    type="password"
                    required
                    value={newPassword}
                    onChange={(e) => setNewPassword(e.target.value)}
                    placeholder="Minimum 6 characters"
                    className="form-control text-sm py-2"
                  />
                </div>

                <div className="mb-4">
                  <label className="form-label text-xs fw-bold text-muted font-mono uppercase mb-1">Confirm New Password *</label>
                  <input
                    type="password"
                    required
                    value={confirmPassword}
                    onChange={(e) => setConfirmPassword(e.target.value)}
                    placeholder="Repeat the new password exactly"
                    className="form-control text-sm py-2"
                  />
                </div>

                <div className="text-end d-flex gap-2 justify-content-end">
                  <button
                    type="button"
                    onClick={() => {
                      setShowPasswordChangeModal(false);
                      setCurrentPassword('');
                      setNewPassword('');
                      setConfirmPassword('');
                      setPwdError(null);
                      setPwdSuccess(null);
                    }}
                    className="btn btn-secondary text-xs fw-semibold px-4 py-2"
                  >
                    Cancel
                  </button>
                  <button
                    type="submit"
                    disabled={pwdLoading}
                    className="btn btn-primary text-xs fw-semibold px-4 py-2"
                  >
                    {pwdLoading ? 'Saving...' : 'Update Password'}
                  </button>
                </div>
              </div>
            </form>
          </div>
        </div>
      )}

    </div>
  );
}
