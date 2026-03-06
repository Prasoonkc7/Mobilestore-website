import { useState } from "react";
import { Link, useNavigate } from "react-router-dom";
import { useAuth } from "../context/AuthContext";

function AdminLoginPage() {
  const navigate = useNavigate();
  const { loginAdmin } = useAuth();

  const [username, setUsername] = useState("admin");
  const [password, setPassword] = useState("");
  const [error, setError] = useState("");

  const onSubmit = async (event) => {
    event.preventDefault();
    setError("");

    try {
      await loginAdmin(username, password);
      navigate("/admin", { replace: true });
    } catch (submitError) {
      setError(submitError.message);
    }
  };

  return (
    <div className="page-stack admin-login-page">
      <h1>Admin Login</h1>
      <p className="muted">Only store administrators can access this panel.</p>
      <form className="checkout-form" onSubmit={onSubmit}>
        <input
          type="text"
          placeholder="Admin username"
          value={username}
          onChange={(event) => setUsername(event.target.value)}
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
        <button type="submit">Login as Admin</button>
      </form>
      <p>
        Customer account? <Link to="/login">Go to customer login</Link>
      </p>
      <p className="muted">Default: username `admin`, password `admin12345`</p>
    </div>
  );
}

export default AdminLoginPage;
