import { BrowserRouter as Router, Routes, Route } from 'react-router-dom';
import { Layout } from './components/layout/Layout';
import { Dashboard } from './pages/Dashboard';
import { Organizations } from './pages/Organizations';
import { Projects } from './pages/Projects';
import { Queues } from './pages/Queues';
import { Jobs } from './pages/Jobs';
import { Workers } from './pages/Workers';
import { DLQ } from './pages/DLQ';
import { Analytics } from './pages/Analytics';
import { ExecutionLogs } from './pages/ExecutionLogs';
import { Notifications } from './pages/Notifications';
import { Login } from './pages/Login';
import { Signup } from './pages/Signup';
import { ForgotPassword } from './pages/ForgotPassword';
import { Onboarding } from './pages/Onboarding';
import { Landing } from './pages/Landing';
import { Features } from './pages/Features';
import { Profile } from './pages/Profile';
import { Settings } from './pages/Settings';
import { AdminPanel } from './pages/AdminPanel';
import { NotFound } from './pages/NotFound';
import { Toaster } from 'sonner';

function App() {
  return (
    <Router>
      <Toaster position="top-right" richColors />
      <Routes>
        {/* Public Routes */}
        <Route path="/" element={<Landing />} />
        <Route path="/login" element={<Login />} />
        <Route path="/signup" element={<Signup />} />
        <Route path="/forgot-password" element={<ForgotPassword />} />
        <Route path="/onboarding" element={<Onboarding />} />
        <Route path="/features" element={<Features />} />

        {/* Dashboard Routes (Protected) */}
        <Route path="/dashboard" element={<Layout />}>
          <Route index element={<Dashboard />} />
          <Route path="organizations" element={<Organizations />} />
          <Route path="projects" element={<Projects />} />
          <Route path="queues" element={<Queues />} />
          <Route path="jobs" element={<Jobs />} />
          <Route path="workers" element={<Workers />} />
          <Route path="dlq" element={<DLQ />} />
          <Route path="analytics" element={<Analytics />} />
          <Route path="logs" element={<ExecutionLogs />} />
          <Route path="notifications" element={<Notifications />} />
          <Route path="profile" element={<Profile />} />
          <Route path="settings" element={<Settings />} />
          <Route path="admin" element={<AdminPanel />} />
          <Route path="retries" element={<NotFound />} />
        </Route>

        {/* Error Routes */}
        <Route path="*" element={<NotFound />} />
      </Routes>
    </Router>
  );
}

export default App;
