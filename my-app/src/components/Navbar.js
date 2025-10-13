import React from "react";
import { useNavigate } from "react-router-dom";
import "./Navbar.css"; // We'll add button styles here

function Navbar({ setUser }) {
  const navigate = useNavigate();

  const handleLogout = () => {
    setUser(null);
    navigate("/login");
  };

  return (
    <nav className="navbar">
      <div className="navbar-logo">
        <h2>HRMS Portal</h2>
      </div>
      <div className="navbar-buttons">
        <button onClick={() => navigate("/hello")}>Dashboard</button>
        <button onClick={() => navigate("/employees")}>Employees</button>
        <button onClick={() => navigate("/attendance")}>Attendance</button>
        <button onClick={() => navigate("/payroll")}>Payroll</button>
        <button onClick={() => navigate("/performance")}>Performance</button>
        <button onClick={() => navigate("/recruitment")}>Recruitment</button>
        <button onClick={() => navigate("/training")}>Training</button>
        <button onClick={() => navigate("/self-service")}>Self Service</button>
        <button onClick={() => navigate("/reports")}>Reports</button>
        
      </div>
    </nav>
  );
}

export default Navbar;
