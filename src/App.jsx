import { Navigate, Route, Routes } from 'react-router-dom';
import { useAuth, homeFor } from './context/AuthContext';
import ProtectedRoute from './components/ProtectedRoute';
import Landing from './pages/auth/Landing';
import Login from './pages/auth/Login';
import Register from './pages/auth/Register';
// Module 1
import Dashboard from './pages/citizen/Dashboard';
import Profile from './pages/citizen/Profile';
import Contacts from './pages/citizen/Contacts';
// Module 2
import ReportForm from './pages/citizen/ReportForm';
import MyReports from './pages/citizen/MyReports';
import ReportDetail from './pages/citizen/ReportDetail';
// Module 3
import IncidentQueue from './pages/coordinator/IncidentQueue';
import IncidentDetail from './pages/coordinator/IncidentDetail';
// Module 4
import ResponderHome from './pages/responder/ResponderHome';
import AssignmentDetail from './pages/responder/AssignmentDetail';
// Module 5
import LiveMap from './pages/shared/LiveMap';
import Resources from './pages/shared/Resources';
import Notifications from './pages/shared/Notifications';
// Module 6
import VolunteerProfile from './pages/shared/VolunteerProfile';
import VolunteerList from './pages/admin/VolunteerList';
import Analytics from './pages/admin/Analytics';
import AuditLog from './pages/admin/AuditLog';
import AccountRequests from './pages/admin/AccountRequests';
import Users from './pages/admin/Users';
import Messages from './pages/shared/Messages';

const CIT = ['citizen', 'volunteer'];
const STAFF = ['coordinator', 'admin'];
const P = (roles, el) => <ProtectedRoute roles={roles}>{el}</ProtectedRoute>;

function Home() {
  const { user, loading } = useAuth();
  if (loading) return null;
  return user ? <Navigate to={homeFor(user.role)} replace /> : <Landing />;
}

export default function App() {
  return (
    <Routes>
      <Route path="/" element={<Home />} />
      <Route path="/login" element={<Login />} />
      <Route path="/register" element={<Register />} />

      {/* Module 1 */}
      <Route path="/dashboard" element={P(CIT, <Dashboard />)} />
      <Route path="/contacts" element={P(CIT, <Contacts />)} />
      <Route path="/profile" element={P(null, <Profile />)} />
      {/* Module 2 */}
      <Route path="/report/new" element={P(CIT, <ReportForm />)} />
      <Route path="/reports" element={P(CIT, <MyReports />)} />
      <Route path="/reports/:id" element={P(CIT, <ReportDetail />)} />
      {/* Module 3 */}
      <Route path="/incidents" element={P(STAFF, <IncidentQueue />)} />
      <Route path="/incidents/:id" element={P(STAFF, <IncidentDetail />)} />
      {/* Module 4 */}
      <Route path="/responder" element={P(['responder'], <ResponderHome />)} />
      <Route path="/responder/:id" element={P(['responder'], <AssignmentDetail />)} />
      {/* Module 5 */}
      <Route path="/map" element={P(['coordinator', 'admin', 'responder'], <LiveMap />)} />
      <Route path="/resources" element={P(null, <Resources />)} />
      <Route path="/notifications" element={P(null, <Notifications />)} />
      <Route path="/messages" element={P(null, <Messages />)} />
      <Route path="/messages/:userId" element={P(null, <Messages />)} />
      {/* Module 6 */}
      <Route path="/volunteer" element={P(['volunteer'], <VolunteerProfile />)} />
      <Route path="/volunteers" element={P(STAFF, <VolunteerList />)} />
      <Route path="/analytics" element={P(STAFF, <Analytics />)} />
      <Route path="/users" element={P(STAFF, <Users />)} />
      <Route path="/requests" element={P(STAFF, <AccountRequests />)} />
      <Route path="/audit" element={P(['admin'], <AuditLog />)} />

      <Route path="*" element={<Home />} />
    </Routes>
  );
}
