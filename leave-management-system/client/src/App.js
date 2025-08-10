import React from 'react';
import { BrowserRouter as Router, Routes, Route } from 'react-router-dom';
import { Layout } from 'antd';
import { AuthProvider } from './context/AuthContext';
import Navbar from './components/Navbar';
import ProtectedRoute from './components/ProtectedRoute';
import LoginPage from './pages/LoginPage';
import Dashboard from './pages/Dashboard';
import ApplyLeave from './pages/ApplyLeave';
import LeaveHistory from './pages/LeaveHistory';
import Unauthorized from './pages/Unauthorized';
import ManagerApprovals from './pages/ManagerApprovals';
import ManagerDashboardPage from './pages/ManagerDashboardPage';
import Logout from "./pages/Logout";
import './App.css';
import RegisterStart from './pages/RegisterStart';
import VerifyTempPassword from './pages/VerifyTempPassword';
import FinalRegister from './pages/FinalRegister';


const App = () => {
  return (
    <AuthProvider>
      <Router>
        {/* <Layout style={{
  minHeight: '100vh',
  background: 'linear-gradient(to right, #5b86e5, #36d1dc, #7f53ac)',
}}> */}

          <Layout style={{minHeight: '100vh',backgroundColor:"#e6f7ff"}}> 
            <Navbar />
            <Layout.Content style={{ padding: '24px' }}>
            <Routes>
              <Route path="/" element={<LoginPage />} />
  <Route path="/send-temp-password" element={<RegisterStart />} />
  <Route path="/verify-temp-password" element={<VerifyTempPassword />} />
  <Route path="/final-register" element={<FinalRegister />} />

  
            <Route path="/dashboard" element={<ProtectedRoute><Dashboard /></ProtectedRoute>} />
              <Route
                path="/apply-leave"
                element={
                  <ProtectedRoute role="employee">
                    <ApplyLeave />
                  </ProtectedRoute>
                }
              />

              <Route
            path="/manager-dashboard"
            element={
              <ProtectedRoute allowedRoles={['manager']}>
                <ManagerDashboardPage />
              </ProtectedRoute>
            }
          />
              <Route path="/leave-history" element={<ProtectedRoute><LeaveHistory /></ProtectedRoute>} />

 <Route path="/unauthorized" element={<Unauthorized />} />

              <Route
  path="/approvals"
  element={
    <ProtectedRoute role="manager">
      <ManagerApprovals />
    </ProtectedRoute>
  }
/>
         <Route path="/logout" element={<Logout />} />


            </Routes>


          </Layout.Content>
        </Layout>
      </Router>
    </AuthProvider>
  );
};

export default App;
