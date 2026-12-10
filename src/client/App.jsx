import { ForcePasswordChange } from './components/common/ForcePasswordChange';
import React, { lazy, Suspense } from 'react';
import { BrowserRouter, Routes, Route, Navigate, useLocation } from 'react-router-dom';
import { QueryClient, QueryClientProvider } from '@tanstack/react-query';
import { AuthProvider, useAuth } from './context/AuthContext';
import { NotificationProvider } from './context/NotificationContext';
import { StaffLayout } from './components/layout/StaffLayout';
import { StudentLayout } from './components/layout/StudentLayout';
import { StaffTicketsPage } from './components/common/StaffTicketsPage';

// Unified Login
import { UnifiedLogin } from './portals/UnifiedLogin';

// Student Portal (15 pages)
const StudentLogin = lazy(() => import('./portals/student/StudentLogin').then((m) => ({ default: m.StudentLogin })));
const StudentHome = lazy(() => import('./portals/student/StudentHome').then((m) => ({ default: m.StudentHome })));
const StudentProfile = lazy(() =>
  import('./portals/student/StudentProfile').then((m) => ({ default: m.StudentProfile }))
);
const StudentDigitalId = lazy(() =>
  import('./portals/student/StudentDigitalId').then((m) => ({ default: m.StudentDigitalId }))
);
const StudentSchedule = lazy(() =>
  import('./portals/student/StudentSchedule').then((m) => ({ default: m.StudentSchedule }))
);
const StudentAnnouncements = lazy(() =>
  import('./portals/student/StudentAnnouncements').then((m) => ({ default: m.StudentAnnouncements }))
);
const StudentVenue = lazy(() => import('./portals/student/StudentVenue').then((m) => ({ default: m.StudentVenue })));
const StudentGuidelines = lazy(() =>
  import('./portals/student/StudentGuidelines').then((m) => ({ default: m.StudentGuidelines }))
);
const StudentContacts = lazy(() =>
  import('./portals/student/StudentContacts').then((m) => ({ default: m.StudentContacts }))
);
const StudentEvaluation = lazy(() =>
  import('./portals/student/StudentEvaluation').then((m) => ({ default: m.StudentEvaluation }))
);
const StudentWorkshops = lazy(() =>
  import('./portals/student/StudentWorkshops').then((m) => ({ default: m.StudentWorkshops }))
);
const StudentWorkshopDetail = lazy(() =>
  import('./portals/student/StudentWorkshopDetail').then((m) => ({ default: m.StudentWorkshopDetail }))
);
const StudentEventPass = lazy(() =>
  import('./portals/student/StudentEventPass').then((m) => ({ default: m.StudentEventPass }))
);
const StudentHelpdesk = lazy(() =>
  import('./portals/student/StudentHelpdesk').then((m) => ({ default: m.StudentHelpdesk }))
);
const StudentTicketDetail = lazy(() =>
  import('./portals/student/StudentTicketDetail').then((m) => ({ default: m.StudentTicketDetail }))
);

// Mentor Portal (10 pages)
const MentorLogin = lazy(() => import('./portals/mentor/MentorLogin').then((m) => ({ default: m.MentorLogin })));
const MentorDashboard = lazy(() =>
  import('./portals/mentor/MentorDashboard').then((m) => ({ default: m.MentorDashboard }))
);
const MentorStudents = lazy(() =>
  import('./portals/mentor/MentorStudents').then((m) => ({ default: m.MentorStudents }))
);
const MentorStudentProfile = lazy(() =>
  import('./portals/mentor/MentorStudentProfile').then((m) => ({ default: m.MentorStudentProfile }))
);
const MentorRegisterWizard = lazy(() =>
  import('./portals/mentor/MentorRegisterWizard').then((m) => ({ default: m.MentorRegisterWizard }))
);
const MentorTracking = lazy(() =>
  import('./portals/mentor/MentorTracking').then((m) => ({ default: m.MentorTracking }))
);
const MentorEvaluations = lazy(() =>
  import('./portals/mentor/MentorEvaluations').then((m) => ({ default: m.MentorEvaluations }))
);
const MentorAnnouncements = lazy(() =>
  import('./portals/mentor/MentorAnnouncements').then((m) => ({ default: m.MentorAnnouncements }))
);
const MentorReports = lazy(() => import('./portals/mentor/MentorReports').then((m) => ({ default: m.MentorReports })));
const MentorTickets = lazy(() => import('./portals/mentor/MentorTickets').then((m) => ({ default: m.MentorTickets })));

// Reg Desk Portal (8 pages)
const RegDeskLogin = lazy(() => import('./portals/regdesk/RegDeskLogin').then((m) => ({ default: m.RegDeskLogin })));
const RegDeskSearch = lazy(() => import('./portals/regdesk/RegDeskSearch').then((m) => ({ default: m.RegDeskSearch })));
const RegDeskNewRegistration = lazy(() =>
  import('./portals/regdesk/RegDeskNewRegistration').then((m) => ({ default: m.RegDeskNewRegistration }))
);
const RegDeskDuplicateCheck = lazy(() =>
  import('./portals/regdesk/RegDeskDuplicateCheck').then((m) => ({ default: m.RegDeskDuplicateCheck }))
);
const RegDeskCards = lazy(() => import('./portals/regdesk/RegDeskCards').then((m) => ({ default: m.RegDeskCards })));
const RegDeskCheckin = lazy(() =>
  import('./portals/regdesk/RegDeskCheckin').then((m) => ({ default: m.RegDeskCheckin }))
);
const RegDeskCorrections = lazy(() =>
  import('./portals/regdesk/RegDeskCorrections').then((m) => ({ default: m.RegDeskCorrections }))
);
const RegDeskStatistics = lazy(() =>
  import('./portals/regdesk/RegDeskStatistics').then((m) => ({ default: m.RegDeskStatistics }))
);

// Judge Portal (5 pages)
const JudgeLogin = lazy(() => import('./portals/judge/JudgeLogin').then((m) => ({ default: m.JudgeLogin })));
const JudgeAssignedProjects = lazy(() =>
  import('./portals/judge/JudgeAssignedProjects').then((m) => ({ default: m.JudgeAssignedProjects }))
);
const JudgeProjectDetail = lazy(() =>
  import('./portals/judge/JudgeProjectDetail').then((m) => ({ default: m.JudgeProjectDetail }))
);
const JudgeScoreSubmit = lazy(() =>
  import('./portals/judge/JudgeScoreSubmit').then((m) => ({ default: m.JudgeScoreSubmit }))
);
const JudgeSubmittedList = lazy(() =>
  import('./portals/judge/JudgeSubmittedList').then((m) => ({ default: m.JudgeSubmittedList }))
);

// Volunteer Portal
const VolunteerLogin = lazy(() =>
  import('./portals/volunteer/VolunteerLogin').then((m) => ({ default: m.VolunteerLogin }))
);
const VolunteerDashboard = lazy(() =>
  import('./portals/volunteer/VolunteerDashboard').then((m) => ({ default: m.VolunteerDashboard }))
);
const VolunteerEvents = lazy(() =>
  import('./portals/volunteer/VolunteerEvents').then((m) => ({ default: m.VolunteerEvents }))
);

// Helpdesk Portal (5 pages)
const HelpdeskLogin = lazy(() =>
  import('./portals/helpdesk/HelpdeskLogin').then((m) => ({ default: m.HelpdeskLogin }))
);
const HelpdeskQueue = lazy(() =>
  import('./portals/helpdesk/HelpdeskQueue').then((m) => ({ default: m.HelpdeskQueue }))
);
const HelpdeskReports = lazy(() =>
  import('./portals/helpdesk/HelpdeskReports').then((m) => ({ default: m.HelpdeskReports }))
);

// Admin Level 1 Portal (7 pages)
const AdminLogin = lazy(() => import('./portals/admin/AdminLogin').then((m) => ({ default: m.AdminLogin })));
const AdminOperations = lazy(() =>
  import('./portals/admin/AdminOperations').then((m) => ({ default: m.AdminOperations }))
);
const AdminUsers = lazy(() => import('./portals/admin/AdminUsers').then((m) => ({ default: m.AdminUsers })));
const AdminAnnouncements = lazy(() =>
  import('./portals/admin/AdminAnnouncements').then((m) => ({ default: m.AdminAnnouncements }))
);
const AdminEventInfo = lazy(() =>
  import('./portals/admin/AdminEventInfo').then((m) => ({ default: m.AdminEventInfo }))
);
const AdminReports = lazy(() => import('./portals/admin/AdminReports').then((m) => ({ default: m.AdminReports })));

// Super Admin Level 2 Portal (11 pages)
const SuperAdminLogin = lazy(() =>
  import('./portals/superadmin/SuperAdminLogin').then((m) => ({ default: m.SuperAdminLogin }))
);
const SuperAdminOverview = lazy(() =>
  import('./portals/superadmin/SuperAdminOverview').then((m) => ({ default: m.SuperAdminOverview }))
);
const SuperAdminUsersRoles = lazy(() =>
  import('./portals/superadmin/SuperAdminUsersRoles').then((m) => ({ default: m.SuperAdminUsersRoles }))
);
const SuperAdminStatesMentors = lazy(() =>
  import('./portals/superadmin/SuperAdminStatesMentors').then((m) => ({ default: m.SuperAdminStatesMentors }))
);
const SuperAdminRegSettings = lazy(() =>
  import('./portals/superadmin/SuperAdminRegSettings').then((m) => ({ default: m.SuperAdminRegSettings }))
);
const SuperAdminEvents = lazy(() =>
  import('./portals/superadmin/SuperAdminEvents').then((m) => ({ default: m.SuperAdminEvents }))
);
const SuperAdminAddEvent = lazy(() =>
  import('./portals/superadmin/SuperAdminAddEvent').then((m) => ({ default: m.SuperAdminAddEvent }))
);
const SuperAdminPanels = lazy(() =>
  import('./portals/superadmin/SuperAdminPanels').then((m) => ({ default: m.SuperAdminPanels }))
);
const SuperAdminReports = lazy(() =>
  import('./portals/superadmin/SuperAdminReports').then((m) => ({ default: m.SuperAdminReports }))
);
const SuperAdminAuditLogs = lazy(() =>
  import('./portals/superadmin/SuperAdminAuditLogs').then((m) => ({ default: m.SuperAdminAuditLogs }))
);
const SuperAdminSystemSettings = lazy(() =>
  import('./portals/superadmin/SuperAdminSystemSettings').then((m) => ({ default: m.SuperAdminSystemSettings }))
);

const queryClient = new QueryClient();

const ROLE_HOME = {
  STUDENT: '/student/home',
  MENTOR: '/mentor/dashboard',
  REG_DESK: '/regdesk/search',
  VOLUNTEER: '/volunteer/dashboard',
  JUDGE: '/judge/projects',
  HELPDESK: '/helpdesk/queue',
  ADMIN: '/admin/operations',
  SUPER_ADMIN: '/superadmin/overview'
};

const ProtectedRoute = ({ children, allowedRoles, layout = 'staff' }) => {
  const { user, loading } = useAuth();
  const location = useLocation();

  if (loading) {
    return (
      <div className="min-h-screen bg-ncsc-surface flex items-center justify-center text-xs text-slate-500">
        Verifying session...
      </div>
    );
  }

  if (!user) {
    return <Navigate to="/login" state={{ from: location }} replace />;
  }

  if (user.mustChangePassword) {
    return <ForcePasswordChange />;
  }

  // If user switched role via DemoRoleSwitcher and is on another role's URL, smoothly redirect them to their new role's home
  if (!allowedRoles.includes(user.role) && user.role !== 'SUPER_ADMIN') {
    return <Navigate to={ROLE_HOME[user.role] || '/login'} replace />;
  }

  if (layout === 'student' || user.role === 'STUDENT') {
    return <StudentLayout>{children}</StudentLayout>;
  }

  return <StaffLayout>{children}</StaffLayout>;
};

const AutoRedirectHome = () => {
  const { user, loading } = useAuth();
  if (loading) return null;
  if (!user) return <Navigate to="/login" replace />;
  return <Navigate to={ROLE_HOME[user.role] || '/login'} replace />;
};

export function App() {
  return (
    <QueryClientProvider client={queryClient}>
      <AuthProvider>
        <NotificationProvider>
          <BrowserRouter>
            <Suspense
              fallback={
                <div className="min-h-screen flex items-center justify-center text-sm text-slate-500">Loading…</div>
              }
            >
              <Routes>
                {/* Public / Login Routes */}
                <Route path="/" element={<AutoRedirectHome />} />
                <Route path="/login" element={<UnifiedLogin />} />
                <Route path="/student/login" element={<StudentLogin />} />
                <Route path="/mentor/login" element={<MentorLogin />} />
                <Route path="/regdesk/login" element={<RegDeskLogin />} />
                <Route path="/volunteer/login" element={<VolunteerLogin />} />
                <Route path="/judge/login" element={<JudgeLogin />} />
                <Route path="/helpdesk/login" element={<HelpdeskLogin />} />
                <Route path="/admin/login" element={<AdminLogin />} />
                <Route path="/superadmin/login" element={<SuperAdminLogin />} />

                {/* STUDENT PORTAL */}
                <Route
                  path="/student/home"
                  element={
                    <ProtectedRoute allowedRoles={['STUDENT']} layout="student">
                      <StudentHome />
                    </ProtectedRoute>
                  }
                />
                <Route
                  path="/student/profile"
                  element={
                    <ProtectedRoute allowedRoles={['STUDENT']} layout="student">
                      <StudentProfile />
                    </ProtectedRoute>
                  }
                />
                <Route
                  path="/student/id-card"
                  element={
                    <ProtectedRoute allowedRoles={['STUDENT']} layout="student">
                      <StudentDigitalId />
                    </ProtectedRoute>
                  }
                />
                <Route
                  path="/student/schedule"
                  element={
                    <ProtectedRoute allowedRoles={['STUDENT']} layout="student">
                      <StudentSchedule />
                    </ProtectedRoute>
                  }
                />
                <Route
                  path="/student/announcements"
                  element={
                    <ProtectedRoute allowedRoles={['STUDENT']} layout="student">
                      <StudentAnnouncements />
                    </ProtectedRoute>
                  }
                />
                <Route
                  path="/student/venue"
                  element={
                    <ProtectedRoute allowedRoles={['STUDENT']} layout="student">
                      <StudentVenue />
                    </ProtectedRoute>
                  }
                />
                <Route
                  path="/student/guidelines"
                  element={
                    <ProtectedRoute allowedRoles={['STUDENT']} layout="student">
                      <StudentGuidelines />
                    </ProtectedRoute>
                  }
                />
                <Route
                  path="/student/contacts"
                  element={
                    <ProtectedRoute allowedRoles={['STUDENT']} layout="student">
                      <StudentContacts />
                    </ProtectedRoute>
                  }
                />
                <Route
                  path="/student/evaluation"
                  element={
                    <ProtectedRoute allowedRoles={['STUDENT']} layout="student">
                      <StudentEvaluation />
                    </ProtectedRoute>
                  }
                />
                <Route
                  path="/student/workshops"
                  element={
                    <ProtectedRoute allowedRoles={['STUDENT']} layout="student">
                      <StudentWorkshops />
                    </ProtectedRoute>
                  }
                />
                <Route
                  path="/student/workshops/:id"
                  element={
                    <ProtectedRoute allowedRoles={['STUDENT']} layout="student">
                      <StudentWorkshopDetail />
                    </ProtectedRoute>
                  }
                />
                <Route
                  path="/student/workshops/:id/pass"
                  element={
                    <ProtectedRoute allowedRoles={['STUDENT']} layout="student">
                      <StudentEventPass />
                    </ProtectedRoute>
                  }
                />
                <Route
                  path="/student/help"
                  element={
                    <ProtectedRoute allowedRoles={['STUDENT']} layout="student">
                      <StudentHelpdesk />
                    </ProtectedRoute>
                  }
                />
                <Route
                  path="/student/help/:id"
                  element={
                    <ProtectedRoute allowedRoles={['STUDENT']} layout="student">
                      <StudentTicketDetail />
                    </ProtectedRoute>
                  }
                />

                {/* STATE MENTOR PORTAL */}
                <Route
                  path="/mentor/dashboard"
                  element={
                    <ProtectedRoute allowedRoles={['MENTOR']}>
                      <MentorDashboard />
                    </ProtectedRoute>
                  }
                />
                <Route
                  path="/mentor/students"
                  element={
                    <ProtectedRoute allowedRoles={['MENTOR']}>
                      <MentorStudents />
                    </ProtectedRoute>
                  }
                />
                <Route
                  path="/mentor/students/:id"
                  element={
                    <ProtectedRoute allowedRoles={['MENTOR']}>
                      <MentorStudentProfile />
                    </ProtectedRoute>
                  }
                />
                <Route
                  path="/mentor/register"
                  element={
                    <ProtectedRoute allowedRoles={['MENTOR']}>
                      <MentorRegisterWizard />
                    </ProtectedRoute>
                  }
                />
                <Route
                  path="/mentor/tracking"
                  element={
                    <ProtectedRoute allowedRoles={['MENTOR']}>
                      <MentorTracking />
                    </ProtectedRoute>
                  }
                />
                <Route
                  path="/mentor/evaluations"
                  element={
                    <ProtectedRoute allowedRoles={['MENTOR']}>
                      <MentorEvaluations />
                    </ProtectedRoute>
                  }
                />
                <Route
                  path="/mentor/announcements"
                  element={
                    <ProtectedRoute allowedRoles={['MENTOR']}>
                      <MentorAnnouncements />
                    </ProtectedRoute>
                  }
                />
                <Route
                  path="/mentor/reports"
                  element={
                    <ProtectedRoute allowedRoles={['MENTOR']}>
                      <MentorReports />
                    </ProtectedRoute>
                  }
                />
                <Route
                  path="/mentor/tickets"
                  element={
                    <ProtectedRoute allowedRoles={['MENTOR']}>
                      <MentorTickets />
                    </ProtectedRoute>
                  }
                />

                {/* REGISTRATION DESK PORTAL */}
                <Route
                  path="/regdesk/search"
                  element={
                    <ProtectedRoute allowedRoles={['REG_DESK']}>
                      <RegDeskSearch />
                    </ProtectedRoute>
                  }
                />
                <Route
                  path="/regdesk/new"
                  element={
                    <ProtectedRoute allowedRoles={['REG_DESK']}>
                      <RegDeskNewRegistration />
                    </ProtectedRoute>
                  }
                />
                <Route
                  path="/regdesk/duplicate-check"
                  element={
                    <ProtectedRoute allowedRoles={['REG_DESK']}>
                      <RegDeskDuplicateCheck />
                    </ProtectedRoute>
                  }
                />
                <Route
                  path="/regdesk/cards"
                  element={
                    <ProtectedRoute allowedRoles={['REG_DESK']}>
                      <RegDeskCards />
                    </ProtectedRoute>
                  }
                />
                <Route
                  path="/regdesk/checkin"
                  element={
                    <ProtectedRoute allowedRoles={['REG_DESK']}>
                      <RegDeskCheckin />
                    </ProtectedRoute>
                  }
                />
                <Route
                  path="/regdesk/corrections"
                  element={
                    <ProtectedRoute allowedRoles={['REG_DESK']}>
                      <RegDeskCorrections />
                    </ProtectedRoute>
                  }
                />
                <Route
                  path="/regdesk/stats"
                  element={
                    <ProtectedRoute allowedRoles={['REG_DESK']}>
                      <RegDeskStatistics />
                    </ProtectedRoute>
                  }
                />
                <Route
                  path="/regdesk/tickets"
                  element={
                    <ProtectedRoute allowedRoles={['REG_DESK']}>
                      <StaffTicketsPage />
                    </ProtectedRoute>
                  }
                />

                {/* VOLUNTEER PORTAL */}
                <Route
                  path="/volunteer/dashboard"
                  element={
                    <ProtectedRoute allowedRoles={['VOLUNTEER']}>
                      <VolunteerDashboard />
                    </ProtectedRoute>
                  }
                />
                <Route
                  path="/volunteer/events"
                  element={
                    <ProtectedRoute allowedRoles={['VOLUNTEER']}>
                      <VolunteerEvents />
                    </ProtectedRoute>
                  }
                />
                <Route
                  path="/volunteer/tickets"
                  element={
                    <ProtectedRoute allowedRoles={['VOLUNTEER']}>
                      <StaffTicketsPage />
                    </ProtectedRoute>
                  }
                />

                {/* EVALUATION PANEL (JUDGE) PORTAL */}
                <Route
                  path="/judge/projects"
                  element={
                    <ProtectedRoute allowedRoles={['JUDGE']}>
                      <JudgeAssignedProjects />
                    </ProtectedRoute>
                  }
                />
                <Route
                  path="/judge/projects/:id"
                  element={
                    <ProtectedRoute allowedRoles={['JUDGE']}>
                      <JudgeProjectDetail />
                    </ProtectedRoute>
                  }
                />
                <Route
                  path="/judge/evaluate/:id"
                  element={
                    <ProtectedRoute allowedRoles={['JUDGE']}>
                      <JudgeScoreSubmit />
                    </ProtectedRoute>
                  }
                />
                <Route
                  path="/judge/submitted"
                  element={
                    <ProtectedRoute allowedRoles={['JUDGE']}>
                      <JudgeSubmittedList />
                    </ProtectedRoute>
                  }
                />
                <Route
                  path="/judge/tickets"
                  element={
                    <ProtectedRoute allowedRoles={['JUDGE']}>
                      <StaffTicketsPage />
                    </ProtectedRoute>
                  }
                />

                {/* HELPDESK PORTAL */}
                <Route
                  path="/helpdesk/queue"
                  element={
                    <ProtectedRoute allowedRoles={['HELPDESK', 'ADMIN']}>
                      <HelpdeskQueue />
                    </ProtectedRoute>
                  }
                />
                <Route
                  path="/helpdesk/reports"
                  element={
                    <ProtectedRoute allowedRoles={['HELPDESK', 'ADMIN']}>
                      <HelpdeskReports />
                    </ProtectedRoute>
                  }
                />

                {/* ADMIN LEVEL 1 PORTAL */}
                <Route
                  path="/admin/operations"
                  element={
                    <ProtectedRoute allowedRoles={['ADMIN']}>
                      <AdminOperations />
                    </ProtectedRoute>
                  }
                />
                <Route
                  path="/admin/users"
                  element={
                    <ProtectedRoute allowedRoles={['ADMIN', 'SUPER_ADMIN']}>
                      <AdminUsers />
                    </ProtectedRoute>
                  }
                />
                <Route
                  path="/admin/announcements"
                  element={
                    <ProtectedRoute allowedRoles={['ADMIN']}>
                      <AdminAnnouncements />
                    </ProtectedRoute>
                  }
                />
                <Route
                  path="/admin/event-info"
                  element={
                    <ProtectedRoute allowedRoles={['ADMIN']}>
                      <AdminEventInfo />
                    </ProtectedRoute>
                  }
                />
                <Route
                  path="/admin/reports"
                  element={
                    <ProtectedRoute allowedRoles={['ADMIN']}>
                      <AdminReports />
                    </ProtectedRoute>
                  }
                />

                {/* SUPER ADMIN LEVEL 2 PORTAL */}
                <Route
                  path="/superadmin/overview"
                  element={
                    <ProtectedRoute allowedRoles={['SUPER_ADMIN']}>
                      <SuperAdminOverview />
                    </ProtectedRoute>
                  }
                />
                <Route
                  path="/superadmin/users-roles"
                  element={
                    <ProtectedRoute allowedRoles={['SUPER_ADMIN']}>
                      <SuperAdminUsersRoles />
                    </ProtectedRoute>
                  }
                />
                <Route
                  path="/superadmin/states-mentors"
                  element={
                    <ProtectedRoute allowedRoles={['SUPER_ADMIN']}>
                      <SuperAdminStatesMentors />
                    </ProtectedRoute>
                  }
                />
                <Route
                  path="/superadmin/reg-settings"
                  element={
                    <ProtectedRoute allowedRoles={['SUPER_ADMIN']}>
                      <SuperAdminRegSettings />
                    </ProtectedRoute>
                  }
                />
                <Route
                  path="/superadmin/events"
                  element={
                    <ProtectedRoute allowedRoles={['SUPER_ADMIN']}>
                      <SuperAdminEvents />
                    </ProtectedRoute>
                  }
                />
                <Route
                  path="/superadmin/events/new"
                  element={
                    <ProtectedRoute allowedRoles={['SUPER_ADMIN']}>
                      <SuperAdminAddEvent />
                    </ProtectedRoute>
                  }
                />
                <Route
                  path="/superadmin/panels"
                  element={
                    <ProtectedRoute allowedRoles={['SUPER_ADMIN']}>
                      <SuperAdminPanels />
                    </ProtectedRoute>
                  }
                />
                <Route
                  path="/superadmin/reports"
                  element={
                    <ProtectedRoute allowedRoles={['SUPER_ADMIN']}>
                      <SuperAdminReports />
                    </ProtectedRoute>
                  }
                />
                <Route
                  path="/superadmin/audit-logs"
                  element={
                    <ProtectedRoute allowedRoles={['SUPER_ADMIN']}>
                      <SuperAdminAuditLogs />
                    </ProtectedRoute>
                  }
                />
                <Route
                  path="/superadmin/system-settings"
                  element={
                    <ProtectedRoute allowedRoles={['SUPER_ADMIN']}>
                      <SuperAdminSystemSettings />
                    </ProtectedRoute>
                  }
                />

                {/* Catch All */}
                <Route path="*" element={<Navigate to="/" replace />} />
              </Routes>
            </Suspense>
          </BrowserRouter>
        </NotificationProvider>
      </AuthProvider>
    </QueryClientProvider>
  );
}

export default App;
