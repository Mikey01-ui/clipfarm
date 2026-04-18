import { BrowserRouter as Router, Routes, Route, useLocation } from 'react-router-dom';
import { AnimatePresence } from 'framer-motion';
import { AuthProvider, useAuth } from "./context/AuthContext";
import { SavedClipsProvider } from "./context/SavedClipsContext";
import ProtectedRoute from "./components/shared/ProtectedRoute";
import AdminRoute from "./components/shared/AdminRoute";

import Landing from "./pages/Landing";
import Login from "./pages/Login";
import RequestAccess from "./pages/RequestAccess";
import IntroAnimation from "./pages/IntroAnimation";
import Dashboard from "./pages/Dashboard";
import AIPlanner from "./pages/AIPlanner";
import SearchResults from "./pages/SearchResults";
import VideoPreview from "./pages/VideoPreview";
import SavedBookmarks from "./pages/SavedBookmarks";
import AdminDashboard from "./pages/AdminDashboard";
import NotFound from "./pages/NotFound";
import './styles/index.css';

const AppRoutes = () => {
  const location = useLocation();
  const { showIntro, setShowIntro } = useAuth();

  return (
    <>
      {showIntro && (
        <IntroAnimation
          onComplete={() => setShowIntro(false)}
        />
      )}
      <AnimatePresence mode="wait">
        <Routes location={location} key={location.pathname}>
          
          {/* Public routes */}
          <Route path="/" element={<Landing />} />
          <Route path="/login" element={<Login />} />
          <Route path="/request-access" element={<RequestAccess />} />
          <Route path="/test-intro" element={<IntroAnimation onComplete={() => console.log('Animation complete')} />} />

        {/* Protected routes */}
        <Route path="/dashboard" element={
          <ProtectedRoute>
            <Dashboard />
          </ProtectedRoute>
        } />
        <Route path="/ai-planner" element={
          <ProtectedRoute>
            <AIPlanner />
          </ProtectedRoute>
        } />
        <Route path="/search" element={
          <ProtectedRoute>
            <SearchResults />
          </ProtectedRoute>
        } />
        <Route path="/preview/:id" element={
          <ProtectedRoute>
            <VideoPreview />
          </ProtectedRoute>
        } />
        <Route path="/saved" element={
          <ProtectedRoute>
            <SavedBookmarks />
          </ProtectedRoute>
        } />

        {/* Admin only */}
        <Route path="/admin" element={
          <AdminRoute>
            <AdminDashboard />
          </AdminRoute>
        } />

        <Route path="*" element={<NotFound />} />

        </Routes>
      </AnimatePresence>
    </>
  );
};

const App = () => (
  <AuthProvider>
    <Router>
      <SavedClipsProvider>
        <AppRoutes />
      </SavedClipsProvider>
    </Router>
  </AuthProvider>
);

export default App;
