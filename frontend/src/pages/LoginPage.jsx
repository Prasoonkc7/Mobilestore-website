import { useState } from "react";
import { Link, useNavigate } from "react-router-dom";
import { useAuth } from "../context/AuthContext";
import { resetPassword } from "../api";

function LoginPage() {
  const navigate = useNavigate();
  const { login } = useAuth();
  const [email, setEmail] = useState("");
  const [password, setPassword] = useState("");
  const [error, setError] = useState("");
  const [message, setMessage] = useState("");

  const onSubmit = async (event) => {
    event.preventDefault();
    setError("");

    try {
      const user = await login(email, password);
      navigate(user.role === "admin" ? "/admin" : "/profile");
    } catch (submitError) {
      setError(submitError.message);
    }
  };

  const onResetPassword = async () => {
    setError("");
    setMessage("");
    if (!email) {
      setError("Enter your email first.");
      return;
    }

    try {
      await resetPassword({ email, newPassword: "newpass123" });
      setMessage("Password reset to temporary value: newpass123");
    } catch (resetError) {
      setError(resetError.message);
    }
  };

  return (
    <div className="page-stack auth-page">
      <h1>Login</h1>
      <form className="checkout-form" onSubmit={onSubmit}>
        <input
          type="email"
          placeholder="Email"
          value={email}
          onChange={(event) => setEmail(event.target.value)}
          required
        />
        <input
          type="password"
          placeholder="Password"
          value={password}
          onChange={(event) => setPassword(event.target.value)}
          required
        />
        {error && <p className="error">{error}</p>}
        {message && <p>{message}</p>}
        <button type="submit">Login</button>
        <button type="button" onClick={onResetPassword}>
          Reset Password
        </button>
      </form>
      <p>
        New customer? <Link to="/register">Create account</Link>
      </p>
      <p>
        Store admin? <Link to="/admin/login">Login to admin panel</Link>
      </p>
      <p className="muted">Demo admin: admin@mobilestore.com / admin12345</p>
    </div>
  );
}

export default LoginPage;
