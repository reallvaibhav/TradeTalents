import React, { useEffect } from "react";
import Button from "react-bootstrap/Button";
import { FaGoogle } from "react-icons/fa";
import { useNavigate } from "react-router-dom";

const Login = () => {
  const navigate = useNavigate();

  useEffect(() => {
    // If already logged in, redirect to discover
    const userInfo = localStorage.getItem("userInfo");
    if (userInfo) {
      navigate("/discover");
    }
  }, [navigate]);

  const [formData, setFormData] = React.useState({
    email: '',
    password: ''
  });

  const handleChange = (e) => {
    setFormData({ ...formData, [e.target.name]: e.target.value });
  };

  const handleDemoLogin = (e) => {
    e.preventDefault();
    if (!formData.email || !formData.password) {
      alert("Please fill all fields to demonstrate login");
      return;
    }
    const derivedUsername = formData.email.split('@')[0];
    const dummyUser = {
      name: derivedUsername,
      email: formData.email,
      username: derivedUsername,
      isDemo: true
    };
    localStorage.setItem("userInfo", JSON.stringify(dummyUser));
    
    // Note: To completely bypass backend, we might need to modify Discover.jsx 
    // as it currently checks backend cookies on mount.
    navigate("/discover");
  };

  const handleGoogleLogin = () => {
    const baseURL = import.meta.env.DEV ? import.meta.env.VITE_LOCALHOST : import.meta.env.VITE_SERVER_URL;
    window.location.href = `${baseURL}/auth/google`;
  };

  return (
    <div className="auth-container">
      <div className="mesh-bg">
        <div className="mesh-blob blob-1"></div>
        <div className="mesh-blob blob-2" style={{ background: "rgba(249, 115, 22, 0.3)" }}></div>
      </div>

      <div className="auth-box">
        <h1 className="auth-title">Welcome to TradeTalents</h1>
        <p className="text-center" style={{ color: "var(--text-muted)", marginBottom: "30px" }}>
          Sign in to start swapping skills with people around the world.
        </p>
        
        <form onSubmit={handleDemoLogin} style={{ display: 'flex', flexDirection: 'column', gap: '15px', marginBottom: '20px' }}>
          <input 
            type="email" 
            name="email" 
            placeholder="Email" 
            value={formData.email}
            onChange={handleChange}
            style={{ padding: '12px', borderRadius: '8px', border: '1px solid #ddd', backgroundColor: '#333', color: '#fff' }} 
          />
          <input 
            type="password" 
            name="password" 
            placeholder="Password" 
            value={formData.password}
            onChange={handleChange}
            style={{ padding: '12px', borderRadius: '8px', border: '1px solid #ddd', backgroundColor: '#333', color: '#fff' }} 
          />
          <Button
            type="submit"
            className="w-100 glowing-btn-orange"
            style={{ padding: "14px", background: "linear-gradient(135deg, #F97316, #ea580c)", border: "none", fontWeight: "700", fontSize: "1.05rem" }}
          >
            Login
          </Button>
        </form>

        <div className="d-flex justify-content-center align-items-center mb-3">
          <hr style={{ width: '40%', borderColor: '#666' }} />
          <span style={{ margin: '0 10px', color: '#666' }}>OR</span>
          <hr style={{ width: '40%', borderColor: '#666' }} />
        </div>

        <div className="d-flex justify-content-center">
          <Button
            className="w-100 d-flex justify-content-center align-items-center"
            style={{ gap: "10px", padding: "14px", background: "#fff", color: "#333", border: "1px solid #ddd", fontWeight: "600", fontSize: "1rem" }}
            onClick={handleGoogleLogin}
          >
            <FaGoogle color="#DB4437" /> Continue with Google
          </Button>
        </div>
        <p className="text-center mt-4" style={{ color: "var(--text-muted)", fontSize: "0.85rem" }}>
          New here? No worries — clicking above will create your account automatically.
        </p>
      </div>
    </div>
  );
};

export default Login;
