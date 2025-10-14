import React, { useState } from "react";
import { useNavigate } from "react-router-dom";
import "./Hello.css";

const Welcome = ({ setUser, user }) => {
  const [isRegistering, setIsRegistering] = useState(false);
  const [dropdownOpen, setDropdownOpen] = useState(false);
  const [name, setName] = useState("");
  const [email, setEmail] = useState("");
  const [password, setPassword] = useState("");
  const [role, setRole] = useState("Employee");
  const [message, setMessage] = useState("");
  const navigate = useNavigate();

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
        if (data.user.role === "Admin" || data.user.role === "HR")
          navigate("/dashboard");
        else navigate("/employee-dashboard");
      } else setMessage(data.message || "Invalid credentials");
    } catch {
      setMessage("Server error");
    }
  };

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
      } else setMessage(data.message || "Registration failed");
    } catch {
      setMessage("Server error");
    }
  };

  const handleLogout = () => {
    setUser(null);
    setDropdownOpen(false);
    navigate("/");
  };

  return (
    <div className="welcome-container">
      {/* Navbar */}
      <nav className="navbar">
        <div className="nav-left">
          <img
            src="https://media.licdn.com/dms/image/v2/D560BAQGgM_pxrbC8Ww/company-logo_200_200/company-logo_200_200/0/1720637148913?e=2147483647&v=beta&t=pQsCkJV4tC_FatZeFZ5Tk2BSrBsdH0tsWsF2UrtS6fs"
            alt="PrimeSource Logo"
            className="logo"
          />
          <h2>PrimeSource</h2>
        </div>

        <div className="nav-right">
          <div className="contact-info">
    📞 +91 8190901250 &nbsp; | &nbsp; ✉️ connect@primesourcellp.com

  </div>
          <a href="#home">Home</a>
          <a href="#career">Career</a>
          <a href="#about">About</a>
          <a href="#services">Services</a>
          <a href="#contact">Contact</a>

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
      <section className="hero" id="home">
        <div className="hero-text">
          <h1>
            Empowering <span>People</span>, Simplifying <span>HR</span>
          </h1>
          <h2>
            <p>We turn your career dreams.</p>
            <p>into clickable reality.</p>
          </h2>
        </div>
      </section>

      {/* Career Section */}
      <section className="career" id="career">
        <div className="career-content">
          <div className="career-image">
            <img
              src="https://primesourcellp.com/assets/two-NeNJN5Bb.png"
              alt="Career Growth"
            />
          </div>
          <div className="career-text">
            <h1>Your Career</h1>
            <h3><p>
              Driven by Commitment, Focused on Your Success – Partner with
              Primesource Consulting.
            </p></h3>
            <ul className="star-list">
              <li>Empowering careers and fueling business growth</li>
              <li>Strong presence across India</li>
              <li>
                Commitment to excellence, integrity, and results-driven hiring
                solutions
              </li>
            </ul>
          </div>
        </div>
      </section>

      {/* Why Choose Us */}
      <section className="why-choose" id="about">
        <div className="why-container">
          <div className="why-text">
            <h1>Why Choose Us</h1>
            <p>
              At Primesource Consulting LLP, we go beyond recruitment — we empower careers and fuel 
              business growth. With a strong presence across India, organizations and professionals 
              alike trust us for our commitment to excellence, integrity, and results-driven hiring solutions.
            </p>
           <ul className="star-list">
  <li>
    <strong>Specific Expertise:</strong> Our consultants bring deep domain knowledge across sectors 
    including IT, digital marketing, HR consulting, Payroll services and more — ensuring tailored solutions for every hiring need.
  </li>
  <li>
    <strong>Quality Over Quantity:</strong> We focus on precision hiring, delivering only the most relevant and pre-screened 
    candidates to save your time and boost recruitment efficiency.
  </li>
  <li>
    <strong>Integrity - Driven Partnerships:</strong> Built on a foundation of trust and transparency, we value long-term 
    relationships with both employers and job seekers.
  </li>
  <li>
    <strong>Proven Track Record:</strong> Hundreds of companies and thousands of professionals have trusted Primesource for
    reliable, results-driven recruitment services.
  </li>
  <li>
    <strong>End-to-End Recruitment Support:</strong> From sourcing to onboarding, we manage the entire hiring process — 
    letting you focus on your core business while we handle the talent.
  </li>
</ul>

          </div>
          <div className="why-image">
            <img
              src="https://primesourcellp.com/assets/three-nos3IvZi.png"
              alt="Team meeting"
            />
          </div>
        </div>
      </section>

      {/* Our Services Section */}
      <section className="services-section" id="services">
        <h1>Our Services</h1>
        <p>Innovation and Technology Driving Your Online Success</p>
        <div className="service-cards">
          {[
            {
              title: "Software Development",
              frontImg:
                "https://cdn-icons-png.flaticon.com/512/9063/9063245.png",
              backText:
                "Our development process combines cutting-edge technology,agile methodologies,and deep industry expertise to deliver software that enhances efficiency,improves performance,and drives growth.",
            },
            {
              title: "Digital Marketing",
              frontImg:
                "https://cdn-icons-png.flaticon.com/512/4149/4149658.png",
              backText:
                "We design data-driven marketing strategies that amplify your online presence and connect you with the right audience.Through SEP,social media marketing,and paid campaigns,we help your brand achieve visibility,engagement,and measurable growth.",
            },
            {
              title: "HR Consulting",
              frontImg:
                "https://cdn-icons-png.flaticon.com/512/3063/3063828.png",
              backText:
                "Our HR consulting services simplify and optimize the hiring process,ensuring you attract,recruit,and retain top talent.With tailored strategies and expert guidance,we help businesses build strong teams that fuel long-term sucess.",
            },
            {
              title: "Payroll Management",
              frontImg:
                "https://cdn-icons-png.flaticon.com/512/9400/9400264.png",
              backText:
                "We provide smart payroll management solutions that reduce complexity and improve accuracy.From salary processing and compliance to reporting and analytics,our services streamline operations,save time and ensure error-free payroll management",
            },
          ].map((service, i) => (
            <div key={i} className="flip-card">
              <div className="flip-inner">
                <div className="flip-front">
                  <img src={service.frontImg} alt={service.title} />
                  <h3>{service.title}</h3>
                </div>
                <div className="flip-back">
                  <p>{service.backText}</p>
                </div>
              </div>
            </div>
          ))}
        </div>
      </section>

      {/* Footer */}
      <footer className="footer" id="contact">
        <div className="footer-container">
          <div className="footer-left">
            <h3>PrimeSource</h3>
            <p>
              Driven by our proactive mindset and purposeful actions, we
              consistently turn vision into impact.
            </p>
          </div>
          <div className="footer-center">
            <h4>Contact Us</h4>
            <p>Primesource Consulting LLP

10/91/K6, Nehru Nager,

Surandai Road, Pavoorchatram,

Tenkasi District - 627806</p>
            <p> +91 8190901250</p>
            <p> connect@primesourcellp.com</p>
          </div>
          <div className="footer-right">
            <h4>Our Services</h4>
            <ul>
              <li>Software Development</li>
              <li>Digital Marketing</li>
              <li>HR Consulting</li>
              <li>Payroll Management</li>
            </ul>
          </div>
        </div>
        <p className="footer-bottom">© 2025 PrimeSource Consulting LLP</p>
      </footer>
    </div>
  );
};

export default Welcome;
