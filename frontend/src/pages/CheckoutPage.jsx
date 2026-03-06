import { useState } from "react";
import { useNavigate } from "react-router-dom";
import { createCheckout } from "../api";
import { useCart } from "../context/CartContext";
import { useAuth } from "../context/AuthContext";

function CheckoutPage() {
  const navigate = useNavigate();
  const { items, totalPrice, clearCart } = useCart();
  const { user } = useAuth();
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState("");
  const [form, setForm] = useState({
    name: "",
    phone: "",
    email: "",
    address: "",
    city: "",
    paymentMethod: "cod"
  });

  const onChange = (event) => {
    setForm((prev) => ({ ...prev, [event.target.name]: event.target.value }));
  };

  const onSubmit = async (event) => {
    event.preventDefault();
    if (!items.length) {
      setError("Your cart is empty.");
      return;
    }

    setLoading(true);
    setError("");

    try {
      const result = await createCheckout({
        customer: {
          name: form.name,
          phone: form.phone,
          email: form.email,
          address: form.address,
          city: form.city
        },
        userId: user?.id,
        paymentMethod: form.paymentMethod,
        items: items.map((item) => ({ id: item.id, quantity: item.quantity }))
      });

      clearCart();

      if (result.redirectUrl) {
        window.location.href = result.redirectUrl;
        return;
      }

      navigate(`/order-confirmation/${result.orderId}`);
    } catch (submitError) {
      setError(submitError.message);
    } finally {
      setLoading(false);
    }
  };

  return (
    <div className="page-stack">
      <h1>Checkout</h1>
      <p>Total payable: NPR {totalPrice.toLocaleString()}</p>
      <form className="checkout-form" onSubmit={onSubmit}>
        <input
          name="name"
          placeholder="Full Name"
          value={form.name}
          onChange={onChange}
          required
        />
        <input
          name="phone"
          placeholder="Phone Number"
          value={form.phone}
          onChange={onChange}
          required
        />
        <input
          type="email"
          name="email"
          placeholder="Email"
          value={form.email}
          onChange={onChange}
          required
        />
        <input
          name="city"
          placeholder="City"
          value={form.city}
          onChange={onChange}
          required
        />
        <textarea
          name="address"
          placeholder="Delivery Address"
          rows="3"
          value={form.address}
          onChange={onChange}
          required
        />

        <fieldset>
          <legend>Payment Option</legend>
          <label>
            <input
              type="radio"
              name="paymentMethod"
              value="esewa"
              checked={form.paymentMethod === "esewa"}
              onChange={onChange}
            />
            eSewa
          </label>
          <label>
            <input
              type="radio"
              name="paymentMethod"
              value="khalti"
              checked={form.paymentMethod === "khalti"}
              onChange={onChange}
            />
            Khalti
          </label>
          <label>
            <input
              type="radio"
              name="paymentMethod"
              value="cod"
              checked={form.paymentMethod === "cod"}
              onChange={onChange}
            />
            Cash on Delivery
          </label>
        </fieldset>

        {error && <p className="error">{error}</p>}
        <button type="submit" disabled={loading}>
          {loading ? "Placing order..." : "Place Order"}
        </button>
      </form>
      <section className="category-overview-card">
        <h2>Order Summary</h2>
        {items.map((item) => (
          <p key={item.id}>
            {item.name} x {item.quantity} = NPR {(item.price * item.quantity).toLocaleString()}
          </p>
        ))}
        <p>Shipping: NPR 150 (free for 3+ items)</p>
      </section>
    </div>
  );
}

export default CheckoutPage;