import { Link, useNavigate } from "react-router-dom";
import { useCart } from "../context/CartContext";

function CartPage() {
  const { items, totalPrice, updateQuantity } = useCart();
  const navigate = useNavigate();

  if (!items.length) {
    return (
      <div className="page-stack">
        <h1>Your cart is empty</h1>
        <Link to="/products">Browse products</Link>
      </div>
    );
  }

  return (
    <div className="page-stack">
      <h1>Shopping Cart</h1>
      <div className="cart-list">
        {items.map((item) => (
          <article key={item.id} className="cart-item">
            <img src={item.image} alt={item.name} />
            <div>
              <h3>{item.name}</h3>
              <p>NPR {item.price.toLocaleString()}</p>
            </div>
            <input
              type="number"
              min="0"
              value={item.quantity}
              onChange={(e) => updateQuantity(item.id, Number(e.target.value))}
            />
            <p>NPR {(item.price * item.quantity).toLocaleString()}</p>
            <button type="button" onClick={() => updateQuantity(item.id, 0)}>
              Remove
            </button>
          </article>
        ))}
      </div>
      <div className="checkout-bar">
        <strong>Total: NPR {totalPrice.toLocaleString()}</strong>
        <div className="row-gap">
          <button onClick={() => navigate("/products")}>Continue Shopping</button>
          <button onClick={() => navigate("/checkout")}>Checkout</button>
        </div>
      </div>
    </div>
  );
}

export default CartPage;