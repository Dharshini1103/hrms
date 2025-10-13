import React, { useState } from "react";
import { BrowserRouter as Router, Routes, Route, Navigate } from "react-router-dom";

// Components
import Hello from "./components/Hello"; // Welcome + Login/Register page
import Login from "./components/Login"; // Optional separate login page
import Attendance from "./components/Attendance";
import EmployeeManagement from "./components/EmployeeManagement";
import Payroll from "./components/Payroll";
import Performance from "./components/Performance";
import Recruitment from "./components/Recruitment";
import Reports from "./components/Reports";
import SelfService from "./components/SelfService";
import Training from "./components/Training";
import Navbar from "./components/Navbar";

function App() {
  const [user, setUser] = useState(null); // Store logged-in user info

  // Protected Route Component
  const ProtectedRoute = ({ children }) => {
    if (!user) return <Navigate to="/" />;
    return children;
  };

  return (
    <Router>
      {/* Show navbar only if logged in */}
      {user && <Navbar setUser={setUser} user={user} />}

      <Routes>
        {/* Landing Page with Login/Register inside Hello.js */}
        <Route path="/" element={<Hello setUser={setUser} user={user} />} />

        {/* Optional separate login page */}
        <Route path="/login" element={<Login setUser={setUser} />} />

        {/* Protected HRMS Modules */}
        <Route
          path="/employees"
          element={
            <ProtectedRoute>
              <EmployeeManagement user={user} />
            </ProtectedRoute>
          }
        />
        <Route
          path="/attendance"
          element={
            <ProtectedRoute>
              <Attendance user={user} />
            </ProtectedRoute>
          }
        />
        <Route
          path="/payroll"
          element={
            <ProtectedRoute>
              <Payroll user={user} />
            </ProtectedRoute>
          }
        />
        <Route
          path="/performance"
          element={
            <ProtectedRoute>
              <Performance user={user} />
            </ProtectedRoute>
          }
        />
        <Route
          path="/recruitment"
          element={
            <ProtectedRoute>
              <Recruitment user={user} />
            </ProtectedRoute>
          }
        />
        <Route
          path="/training"
          element={
            <ProtectedRoute>
              <Training user={user} />
            </ProtectedRoute>
          }
        />
        <Route
          path="/self-service"
          element={
            <ProtectedRoute>
              <SelfService user={user} />
            </ProtectedRoute>
          }
        />
        <Route
          path="/reports"
          element={
            <ProtectedRoute>
              <Reports user={user} />
            </ProtectedRoute>
          }
        />

        {/* Catch-All Redirect */}
        <Route path="*" element={<Navigate to="/" />} />
      </Routes>
    </Router>
  );
}

export default App;
