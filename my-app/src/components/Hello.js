import React, { useState } from "react";
import { useNavigate } from "react-router-dom";
import "./Hello.css";
import styles from "./Module.module.css";

function Hello({ setUser, user }) {
  const [isRegistering, setIsRegistering] = useState(false);
  const [dropdownOpen, setDropdownOpen] = useState(false);
  const [name, setName] = useState("");
  const [email, setEmail] = useState("");
  const [password, setPassword] = useState("");
  const [role, setRole] = useState("Employee"); // default role
  const [message, setMessage] = useState("");
  const navigate = useNavigate();

  // ===== LOGIN =====
  const handleLogin = async (e) => {
    e.preventDefault();
    setMessage("");
    try {
      const res = await fetch("http://localhost:5000/api/login", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ email, password, role }),
      });
      const data = await res.json();
      if (res.ok) {
        setUser(data.user);
        setDropdownOpen(false);

        // Navigate based on role
        if (data.user.role === "Admin" || data.user.role === "HR") navigate("/dashboard");
        else navigate("/employee-dashboard"); // Employee limited access
      } else {
        setMessage(data.message || "Invalid credentials");
      }
    } catch {
      setMessage("Server error");
    }
  };

  // ===== REGISTER =====
  const handleRegister = async (e) => {
    e.preventDefault();
    setMessage("");
    try {
      const res = await fetch("http://localhost:5000/api/register", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ name, email, password, role }),
      });
      const data = await res.json();
      if (res.ok) {
        setMessage("Registration successful! Please login.");
        setIsRegistering(false);
        setName("");
        setEmail("");
        setPassword("");
        setRole("Employee");
      } else {
        setMessage(data.message || "Registration failed");
      }
    } catch {
      setMessage("Server error");
    }
  };

  // ===== LOGOUT =====
  const handleLogout = () => {
    setUser(null);
    setDropdownOpen(false);
    navigate("/");
  };

  // ===== Role-based Action Buttons =====
  const EmployeeActions = ({ user }) => {
    return (
      <div className="actions">
        {/* Everyone can Add */}
        <button onClick={() => alert("Add action")}>Add</button>

        {/* Only Admin & HR can Edit/Delete */}
        {(user.role === "Admin" || user.role === "HR") && (
          <>
            <button onClick={() => alert("Edit action")}>Edit</button>
            <button onClick={() => alert("Delete action")}>Delete</button>
          </>
        )}
      </div>
    );
  };

  return (
    <div className="hello-page">
      {/* Navbar */}
      <nav className="navbar">
        <div className="nav-left">
          <img
            src="https://media.licdn.com/dms/image/v2/D560BAQGgM_pxrbC8Ww/company-logo_200_200/company-logo_200_200/0/1720637148913?e=2147483647&v=beta&t=pQsCkJV4tC_FatZeFZ5Tk2BSrBsdH0tsWsF2UrtS6fs"
            alt="HRMS"
            className="logo"
          />
          <h2>Primesource</h2>
        </div>

        <div className="nav-right">
          <div className="dropdown">
            <button
              className="dropbtn"
              onClick={() => setDropdownOpen(!dropdownOpen)}
            >
              {user ? user.name || "Account ▾" : "Get Started ▾"}
            </button>

            {dropdownOpen && (
              <div className="dropdown-menu">
                {!user && (
                  <>
                    {!isRegistering ? (
                      // ===== LOGIN FORM =====
                      <form onSubmit={handleLogin} className="dropdown-form">
                        <h4>Login</h4>
                        <input
                          type="email"
                          placeholder="Email"
                          value={email}
                          onChange={(e) => setEmail(e.target.value)}
                          required
                        />
                        <input
                          type="password"
                          placeholder="Password"
                          value={password}
                          onChange={(e) => setPassword(e.target.value)}
                          required
                        />
                        <select
                          value={role}
                          onChange={(e) => setRole(e.target.value)}
                        >
                          <option value="Employee">Employee</option>
                          <option value="HR">HR</option>
                          <option value="Admin">Admin</option>
                        </select>
                        <button type="submit">Login</button>
                        <p className="message">{message}</p>
                        <p
                          className="toggle-link"
                          onClick={() => setIsRegistering(true)}
                        >
                          Need an account? Register
                        </p>
                      </form>
                    ) : (
                      // ===== REGISTER FORM =====
                      <form onSubmit={handleRegister} className="dropdown-form">
                        <h4>Register</h4>
                        <input
                          type="text"
                          placeholder="Full Name"
                          value={name}
                          onChange={(e) => setName(e.target.value)}
                          required
                        />
                        <input
                          type="email"
                          placeholder="Email"
                          value={email}
                          onChange={(e) => setEmail(e.target.value)}
                          required
                        />
                        <input
                          type="password"
                          placeholder="Password"
                          value={password}
                          onChange={(e) => setPassword(e.target.value)}
                          required
                        />
                        <select
                          value={role}
                          onChange={(e) => setRole(e.target.value)}
                        >
                          <option value="Employee">Employee</option>
                          <option value="HR">HR</option>
                          <option value="Admin">Admin</option>
                        </select>
                        <button type="submit">Register</button>
                        <p className="message">{message}</p>
                        <p
                          className="toggle-link"
                          onClick={() => setIsRegistering(false)}
                        >
                          Already have an account? Login
                        </p>
                      </form>
                    )}
                  </>
                )}
                {user && (
                  <span className="logout-btn" onClick={handleLogout}>
                    Logout
                  </span>
                )}
              </div>
            )}
          </div>
        </div>
      </nav>

      {/* Hero Section */}
      <section className="hero-section">
        <div className="hero-content">
          <h1>
            Empowering <span>People</span>, Simplifying <span>HR</span>
          </h1>
          <p>Manage employees, attendance, payroll, and more efficiently.</p>

          {/* Role-Based Action Buttons */}
          {user && <EmployeeActions user={user} />}
        </div>
      </section>

      {/* About & Contact */}
      <section className="info-section" id="about">
        <h2>About Us</h2>
        <p>
          We at Primesource Consulting LLP are driven by the startup spirit with the desire to fulfill all
          your human resource needs. We come up with HR solutions within the required time and with quality. 
          Our meticulous screening method assures to provide you with the best hands on the deck.
        </p>
        <p>Industry : Staffing and Recruiting</p>
        <p>Company size : 11-50 employees, 16 associated members</p>
        <p>Founded : 2021</p>
        <p>Specialties : Software Consulting, Staffing, and Application Development</p>
      </section>
      <section className="info-section" id="contact">
        <h2>Contact Us</h2>
        <p>Website : www.primesourcellp.com</p>
        <p>Phone: 8180901250</p>
      </section>
    </div>
  );
}

export default Hello;
