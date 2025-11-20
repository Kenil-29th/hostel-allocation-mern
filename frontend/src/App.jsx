import React, { useState, useEffect, useCallback } from 'react';
import { BrowserRouter as Router, Routes, Route, useNavigate, useLocation, Outlet, Navigate } from 'react-router-dom';
import Swal from 'sweetalert2';

import { AuthProvider, useAuth } from './context/AuthContext';

import Home from './components/Home';
import RoomList from './components/RoomList';
import RoomForm from './components/RoomForm';
import RoomDetail from './components/RoomDetail';
import StudentList from './components/StudentList';
import StudentForm from './components/StudentForm';
import StudentDetail from './components/StudentDetail';
import AllocationManager from './components/AllocationManager';
import OverviewDashboard from './components/OverviewDashboard';
import LoginPage from './components/LoginPage';
import UserDashboard from './components/UserDashboard';
import UserManagement from './components/UserManagement'; 

const ProtectedRoute = ({ children, requiredRole }) => {
  const { isAuthenticated, isLoading, user } = useAuth();

  if (isLoading) {
    return (
        <div className="loading-container">
            <div className="button-spinner"></div>
            <p>Loading application...</p>
        </div>
    );
  }

  if (!isAuthenticated) {
    return <Navigate to="/login" replace />;
  }

  if (requiredRole && user && user.role !== requiredRole) {
    if (user.role === 'user') {
      return <Navigate to="/user-dashboard" replace />;
    } else {
        return <Navigate to="/dashboard" replace />;
    }
  }

  return children ? children : <Outlet />;
};


const AppContent = () => {
  const [dataRefreshTrigger, setDataRefreshTrigger] = useState(0);
  const [backendMessage, setBackendMessage] = useState('');
  const [backendLoading, setBackendLoading] = useState(true);
  const [backendError, setBackendError] = useState(null);

  const navigate = useNavigate();
  const location = useLocation();
  const { logout, isAuthenticated, isAdmin, user } = useAuth();

  useEffect(() => {
    const fetchBackendStatus = async () => {
      try {
        const response = await fetch('http://localhost:5000');
        if (!response.ok) {
          throw new Error(`HTTP error! status: ${response.status}`);
        }
        const data = await response.text();
        setBackendMessage(data);
      } catch (err) {
        console.error("App.jsx: Failed to fetch backend status:", err);
        setBackendError("Failed to connect to backend. Is the server running?");
      } finally {
        setBackendLoading(false);
      }
    };
    fetchBackendStatus();
  }, []);

  const triggerDataRefresh = useCallback(() => {
    setDataRefreshTrigger(prev => prev + 1);
  }, []);

  const isActive = (path) => {
    if (path === '/') return location.pathname === '/';
    if (location.pathname === path) return true;
    return location.pathname.startsWith(path + '/');
  };

  return (
    <>
      <nav className="navbar">
        <button
          onClick={() => navigate('/')}
          className={`nav-button ${isActive('/') ? 'active' : ''}`}
        >
          Home
        </button>

        {isAuthenticated && isAdmin && (
            <>
                <button
                    onClick={() => navigate('/dashboard')}
                    className={`nav-button ${isActive('/dashboard') ? 'active' : ''}`}
                >
                    Dashboard
                </button>
                <button
                    onClick={() => navigate('/rooms')}
                    className={`nav-button ${isActive('/rooms') ? 'active' : ''}`}
                >
                    Manage Rooms
                </button>
                <button
                    onClick={() => navigate('/students')}
                    className={`nav-button ${isActive('/students') ? 'active' : ''}`}
                >
                    Manage Students
                </button>
                <button
                    onClick={() => navigate('/allocate')}
                    className={`nav-button ${isActive('/allocate') ? 'active' : ''}`}
                >
                    Allocate Rooms
                </button>
                <button // NEW: User Management Button for Admin
                    onClick={() => navigate('/users')}
                    className={`nav-button ${isActive('/users') ? 'active' : ''}`}
                >
                    Manage Users
                </button>
            </>
        )}

        {isAuthenticated && !isAdmin && (
            <button
                onClick={() => navigate('/user-dashboard')}
                className={`nav-button ${isActive('/user-dashboard') ? 'active' : ''}`}
            >
                My Hostel Status
            </button>
        )}

        {isAuthenticated ? (
            <button
                onClick={logout}
                className="nav-button"
            >
                Logout ({user?.username})
            </button>
        ) : (
            <button
                onClick={() => navigate('/login')}
                className={`nav-button ${isActive('/login') ? 'active' : ''}`}
            >
                Login
            </button>
        )}
      </nav>

      <div className="card-container">
        <Routes>
          <Route path="/" element={
            <Home
              message={backendMessage}
              loading={backendLoading}
              error={backendError}
            />
          } />

          <Route path="/login" element={<LoginPage />} />

          <Route path="/user-dashboard" element={<ProtectedRoute><UserDashboard /></ProtectedRoute>} />


          <Route element={<ProtectedRoute requiredRole="admin" />}>
              <Route path="/dashboard" element={<OverviewDashboard />} />

              <Route
                path="/rooms"
                element={<RoomList key={`room-list-${dataRefreshTrigger}`} refreshTrigger={triggerDataRefresh} />}
              />
              <Route path="/rooms/add" element={<RoomForm onRoomSaved={triggerDataRefresh} />} />
              <Route path="/rooms/edit/:id" element={<RoomForm onRoomSaved={triggerDataRefresh} />} />
              <Route path="/rooms/:id/details" element={<RoomDetail />} />

              <Route
                path="/students"
                element={<StudentList key={`student-list-${dataRefreshTrigger}`} refreshTrigger={triggerDataRefresh} />}
              />
              <Route path="/students/add" element={<StudentForm onStudentSaved={triggerDataRefresh} />} />
              <Route path="/students/edit/:id" element={<StudentForm onStudentSaved={triggerDataRefresh} />} />
              <Route path="/students/:id/details" element={<StudentDetail />} />

              <Route path="/allocate" element={<AllocationManager refreshData={triggerDataRefresh} />} />

              <Route path="/users" element={<UserManagement />} /> 
          </Route>

          <Route path="/rooms/:id/details" element={<ProtectedRoute><RoomDetail /></ProtectedRoute>} />
          <Route path="/students/:id/details" element={<ProtectedRoute><StudentDetail /></ProtectedRoute>} />


          <Route path="*" element={
            <div className="message-box error">
              <h2>404 - Page Not Found</h2>
              <p>The page you are looking for does not exist.</p>
            </div>
          } />
        </Routes>
      </div>
    </>
  );
};

const App = () => {
  return (
    <Router>
      <AuthProvider>
        <AppContent />
      </AuthProvider>
    </Router>
  );
};

export default App;
