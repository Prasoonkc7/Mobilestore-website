import { useState } from "react";
import { Link, NavLink, useNavigate } from "react-router-dom";
import { useCart } from "../context/CartContext";
import { useAuth } from "../context/AuthContext";

function Navbar() {
  const navigate = useNavigate();
  const { totalItems } = useCart();
  const { user, logout } = useAuth();
  const [search, setSearch] = useState("");

  const onSearch = (event) => {
    event.preventDefault();
    const query = search.trim();
    navigate(query ? `/products?search=${encodeURIComponent(query)}` : "/products");
  };

  return (
    <header className="site-header">
      <div className="container header-content">
        <Link to="/" className="logo">
          MobileStore Nepal
        </Link>
        <form className="search-bar" onSubmit={onSearch}>
          <input
            type="search"
            placeholder="Search mobiles, accessories..."
            value={search}
            onChange={(event) => setSearch(event.target.value)}
          />
          <button type="submit">Search</button>
        </form>
        <nav className="nav-links">
          <NavLink to="/" end>
            Home
          </NavLink>
          <NavLink to="/products">Products</NavLink>
          <NavLink to="/categories">Categories</NavLink>
          <NavLink to="/deals">Deals</NavLink>
          <NavLink to="/cart">Cart ({totalItems})</NavLink>
          {user ? (
            <>
              <NavLink to="/profile">Profile</NavLink>
              {user.role === "admin" && <NavLink to="/admin">Admin</NavLink>}
              <button type="button" onClick={logout} className="ghost-btn">
                Logout
              </button>
            </>
          ) : (
            <>
              <NavLink to="/login">Login</NavLink>
              <NavLink to="/admin/login">Admin Login</NavLink>
              <NavLink to="/register" className="register-nav-btn">
                Register
              </NavLink>
            </>
          )}
        </nav>
      </div>
    </header>
  );
}

export default Navbar;