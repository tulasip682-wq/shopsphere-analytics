import { useState } from "react";
import api from "../services/api";

export default function Login() {
  const [email, setEmail] = useState("admin@shopsphere.com");
  const [password, setPassword] = useState("admin123");
  const [error, setError] = useState("");
  const [showPassword, setShowPassword] = useState(false);
  const [isLoading, setIsLoading] = useState(false);

  const login = async (e) => {
    if (e) {
      e.preventDefault();
    }

    const trimmedEmail = email.trim();
    if (!trimmedEmail || !password) {
      setError("Please enter both email address and password.");
      return;
    }

    setIsLoading(true);
    setError("");

    try {
      const res = await api.post("/auth/login", {
        email: trimmedEmail,
        password
      });

      if (!res.data?.token) {
        setError("Invalid server response. Please check your API URL configuration.");
        return;
      }

      localStorage.setItem("token", res.data.token);
      window.location.href = "/dashboard";
    } catch (err) {
      if (err.response?.status === 401) {
        setError("Invalid credentials. Please try again.");
      } else if (err.response?.data?.message) {
        setError(err.response.data.message);
      } else if (!err.response) {
        setError("Unable to connect to the server. Please make sure the backend is running.");
      } else {
        setError("Login failed. Please try again later.");
      }
    } finally {
      setIsLoading(false);
    }
  };

  return (
    <div className="login-container">
      <div className="login-card">
        <div className="login-header">
          <h1>ShopSphere</h1>
          <p>Analytics Dashboard</p>
        </div>

        <form className="login-form" onSubmit={login}>
          <div className="form-group">
            <label htmlFor="email">Email Address</label>
            <input
              id="email"
              type="email"
              className="input-field"
              placeholder="admin@shopsphere.com"
              value={email}
              onChange={(e) => setEmail(e.target.value)}
            />
          </div>

          <div className="form-group">
            <label htmlFor="password">Password</label>
            <div className="password-wrapper">
              <input
                id="password"
                type={showPassword ? "text" : "password"}
                className="input-field"
                placeholder="Enter your password"
                value={password}
                onChange={(e) => setPassword(e.target.value)}
              />
              <button
                type="button"
                className="password-toggle"
                aria-label={showPassword ? "Hide password" : "Show password"}
                onClick={() => setShowPassword(!showPassword)}
              >
                {showPassword ? "🙈" : "👁️"}
              </button>
            </div>
          </div>

          {error && (
            <div className="login-error">
              ⚠️ {error}
            </div>
          )}

          <button
            type="submit"
            className="login-btn"
            disabled={isLoading}
          >
            {isLoading ? (
              <>
                <span className="loading-spinner"></span>
                Signing in...
              </>
            ) : (
              "Sign In"
            )}
          </button>

          <div className="login-footer">
            <p>Demo credentials: admin@shopsphere.com / admin123</p>
            <p>
              Need help? <a href="#">Contact Support</a>
            </p>
          </div>
        </form>
      </div>
    </div>
  );
}
