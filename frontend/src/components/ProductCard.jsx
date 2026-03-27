import { Link } from "react-router-dom";
import { useCart } from "../context/CartContext";

function ProductCard({ product }) {
  const { addToCart } = useCart();
  const isInStock = product.stock === undefined || product.stock > 0;

  return (
    <article className="product-card">
      <Link to={`/products/${product.id}`}>
        <img src={product.image} alt={product.name} />
      </Link>
      <div className="card-content">
        <span className={isInStock ? "stock-pill stock-pill-in" : "stock-pill stock-pill-out"}>
          {isInStock ? "In Stock" : "Out of Stock"}
        </span>
        <h3>{product.name}</h3>
        <p className="muted">{product.description?.slice(0, 58) || "Premium mobile product"}</p>
        <p className="rating">Rating: {product.rating || 4.2} / 5</p>
        <p className="price">NPR {product.price.toLocaleString()}</p>
        <button type="button" disabled={!isInStock} onClick={() => addToCart(product)}>
          {isInStock ? "Add to Cart" : "Unavailable"}
        </button>
      </div>
    </article>
  );
}

export default ProductCard;