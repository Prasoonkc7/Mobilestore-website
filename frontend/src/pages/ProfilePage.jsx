import { useEffect, useState } from "react";
import { getUserOrders, updateProfile } from "../api";
import { useAuth } from "../context/AuthContext";

function ProfilePage() {
  const { user, setUser } = useAuth();
  const [orders, setOrders] = useState([]);
  const [form, setForm] = useState({ name: user?.name || "", phone: "", address: "" });
  const [message, setMessage] = useState("");

  useEffect(() => {
    getUserOrders().then(setOrders).catch(() => setOrders([]));
  }, []);

  useEffect(() => {
    if (user) {
      setForm((prev) => ({ ...prev, name: user.name || "", phone: user.phone || "", address: user.address || "" }));
    }
  }, [user]);

  const onChange = (event) => {
    setForm((prev) => ({ ...prev, [event.target.name]: event.target.value }));
  };

  const onSubmit = async (event) => {
    event.preventDefault();
    await updateProfile(form);
    setUser((prev) => ({ ...prev, ...form }));
    setMessage("Profile updated.");
  };

  return (
    <div className="page-stack">
      <h1>My Profile</h1>
      <form className="checkout-form" onSubmit={onSubmit}>
        <input name="name" value={form.name} onChange={onChange} placeholder="Full Name" required />
        <input name="phone" value={form.phone} onChange={onChange} placeholder="Phone" />
        <textarea name="address" value={form.address} onChange={onChange} rows="3" placeholder="Address" />
        <button type="submit">Update Profile</button>
        {message && <p>{message}</p>}
      </form>

      <section>
        <h2>Order History</h2>
        {!orders.length ? (
          <p>No orders yet.</p>
        ) : (
          <div className="cart-list">
            {orders.map((order) => (
              <article key={order.id} className="category-overview-card">
                <p><strong>Order:</strong> {order.id}</p>
                <p><strong>Status:</strong> {order.status}</p>
                <p><strong>Total:</strong> NPR {order.total.toLocaleString()}</p>
                <p><strong>Payment:</strong> {order.paymentMethod}</p>
              </article>
            ))}
          </div>
        )}
      </section>
    </div>
  );
}

export default ProfilePage;
