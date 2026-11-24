import { useState } from "react";
import { Link, useNavigate } from "react-router-dom";

import {
  Mail,
  Lock,
  Eye,
  EyeOff,
  ArrowRight,
  Building2,
  ShieldCheck
} from "lucide-react";

import "./Login.css";

function Login() {
  const navigate = useNavigate();

  const [showPassword, setShowPassword] = useState(false);
  const [loading, setLoading] = useState(false);
  const [message, setMessage] = useState("");

  const [formData, setFormData] = useState({
    email: "",
    password: ""
  });

  const handleChange = (e) => {
    setFormData({
      ...formData,
      [e.target.name]: e.target.value
    });
  };

  const handleSubmit = async (e) => {
    e.preventDefault();

    setLoading(true);
    setMessage("");

    try {
      const response = await fetch(
        "http://localhost:5000/api/auth/login",
        {
          method: "POST",
          headers: {
            "Content-Type": "application/json"
          },
          body: JSON.stringify(formData)
        }
      );

      const data = await response.json();

      if (!response.ok) {
        throw new Error(data.message || "Login failed");
      }

      if (!data.token) {
        throw new Error("Authentication token not received");
      }

      // Save JWT Token
      localStorage.setItem("token", data.token);

      // Save User Details
      if (data.user) {
        localStorage.setItem(
          "user",
          JSON.stringify(data.user)
        );
      }

      console.log("Login Successful:", data);

      // Role Based Redirect
      if (data.user?.role === "admin") {
        navigate("/admin-dashboard");
      } else {
        navigate("/dashboard");
      }

    } catch (error) {
      setMessage(error.message || "Something went wrong");
      console.error("Login Error:", error);

    } finally {
      setLoading(false);
    }
  };

  return (
    <div className="login-page">

      <div className="login-container">

        <div className="login-brand">

          <div className="login-logo">
            <Building2 size={28} />
          </div>

          <h2>
            Civic<span>Pulse</span>
          </h2>

        </div>

        <div className="login-heading">

          <h1>Welcome Back!</h1>

          <p>
            Login to your CivicPulse account
            and make your city better.
          </p>

        </div>

        <form onSubmit={handleSubmit}>

          <div className="login-input-group">

            <label>Email Address</label>

            <div className="login-input">

              <Mail size={19} />

              <input
                type="email"
                name="email"
                placeholder="Enter your email"
                value={formData.email}
                onChange={handleChange}
                required
              />

            </div>

          </div>

          <div className="login-input-group">

            <label>Password</label>

            <div className="login-input">

              <Lock size={19} />

              <input
                type={showPassword ? "text" : "password"}
                name="password"
                placeholder="Enter your password"
                value={formData.password}
                onChange={handleChange}
                required
              />

              <button
                type="button"
                className="password-toggle"
                onClick={() => setShowPassword(!showPassword)}
              >
                {showPassword ? (
                  <EyeOff size={19} />
                ) : (
                  <Eye size={19} />
                )}
              </button>

            </div>

          </div>

          {message && (
            <p role="alert">
              {message}
            </p>
          )}

          <button
            type="submit"
            className="login-submit"
            disabled={loading}
          >
            {loading ? "Logging in..." : "Login to Account"}

            {!loading && <ArrowRight size={18} />}

          </button>

        </form>

        <div className="login-footer">

          <p>
            Don't have an account?
            <Link to="/register"> Create Account</Link>
          </p>

          <div className="login-security">

            <ShieldCheck size={17} />

            Secure & Protected Login

          </div>

        </div>

      </div>

    </div>
  );
}

export default Login;