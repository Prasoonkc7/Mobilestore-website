import { useEffect, useState } from "react";
import { getProducts } from "../api";
import { useCart } from "../context/CartContext";

function DealsPage() {
  const [deals, setDeals] = useState([]);
  const { addToCart } = useCart();

  useEffect(() => {
    getProducts()
      .then((items) => {
        const discounted = items
          .map((item) => ({
            ...item,
            originalPrice: Math.round(item.price * 1.12),
            discountPercent: 12
          }))
          .sort((a, b) => a.price - b.price)
          .slice(0, 9);

        setDeals(discounted);
      })
      .catch(() => setDeals([]));
  }, []);

  return (
    <div className="page-stack">
      <h1>Hot Deals</h1>
      <p>Limited-time discounts on popular devices and accessories.</p>
      <div className="deals-grid">
        {deals.map((item) => (
          <article key={item.id} className="deal-card">
            <img src={item.image} alt={item.name} />
            <div className="card-content">
              <p className="deal-badge">-{item.discountPercent}%</p>
              <h3>{item.name}</h3>
              <p>
                <span className="price">NPR {item.price.toLocaleString()}</span>{" "}
                <span className="line-through">NPR {item.originalPrice.toLocaleString()}</span>
              </p>
              <button onClick={() => addToCart(item)}>Add to Cart</button>
            </div>
          </article>
        ))}
      </div>
    </div>
  );
}

export default DealsPage;