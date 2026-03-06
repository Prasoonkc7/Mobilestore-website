import { useEffect, useState } from "react";
import { Link, useNavigate, useParams } from "react-router-dom";
import { getProductById, getProductsWithMeta, submitProductReview } from "../api";
import ProductCard from "../components/ProductCard";
import { useCart } from "../context/CartContext";

function ProductDetailPage() {
  const { id } = useParams();
  const navigate = useNavigate();
  const { addToCart } = useCart();
  const [product, setProduct] = useState(null);
  const [related, setRelated] = useState([]);
  const [reviewForm, setReviewForm] = useState({ name: "", comment: "", rating: 5 });
  const [reviewMessage, setReviewMessage] = useState("");

  useEffect(() => {
    getProductById(id)
      .then((data) => {
        setProduct(data);
        return getProductsWithMeta({ category: data.category, limit: 8 });
      })
      .then((list) => setRelated((list.items || []).filter((item) => item.id !== id).slice(0, 4)))
      .catch(() => {
        setProduct(null);
        setRelated([]);
      });
  }, [id]);

  const onSubmitReview = async (event) => {
    event.preventDefault();
    try {
      await submitProductReview(id, reviewForm);
      const refreshed = await getProductById(id);
      setProduct(refreshed);
      setReviewForm({ name: "", comment: "", rating: 5 });
      setReviewMessage("Review submitted.");
    } catch (error) {
      setReviewMessage(error.message);
    }
  };

  if (!product) return <p>Product not found.</p>;

  const gallery = product.images?.length ? product.images : [product.image, product.image, product.image];

  return (
    <div className="page-stack">
      <section className="detail-layout">
        <div>
          <img src={product.image} alt={product.name} className="detail-image" />
          <div className="gallery-strip">
            {gallery.map((src, index) => (
              <img key={`${src}-${index}`} src={src} alt={`${product.name} ${index + 1}`} />
            ))}
          </div>
        </div>
        <div>
          <h1>{product.name}</h1>
          <p className="price">NPR {product.price.toLocaleString()}</p>
          <p className="rating">Rating: {product.rating} / 5</p>
          <p>{product.stock > 0 ? "In Stock" : "Out of Stock"}</p>
          <button onClick={() => addToCart(product)}>Add to Cart</button>
          <button type="button" onClick={() => {
            addToCart(product);
            navigate("/checkout");
          }}>
            Buy Now
          </button>

          <h2>Specifications</h2>
          <ul className="spec-list">
            <li>Brand: {product.brand}</li>
            <li>Model: {product.specifications.model || "N/A"}</li>
            <li>RAM: {product.specifications.ram}</li>
            <li>Storage: {product.specifications.storage}</li>
            <li>Camera: {product.specifications.camera || "N/A"}</li>
            <li>Battery: {product.specifications.battery}</li>
            <li>Display: {product.specifications.display}</li>
            <li>Processor: {product.specifications.processor}</li>
          </ul>
        </div>
      </section>

      <section className="category-overview-card">
        <h2>Customer Reviews</h2>
        {!product.reviews?.length && <p>No reviews yet.</p>}
        {product.reviews?.map((review) => (
          <article key={review.id}>
            <p>
              <strong>{review.name}</strong> - {review.rating}/5
            </p>
            <p>{review.comment}</p>
          </article>
        ))}

        <form className="checkout-form" onSubmit={onSubmitReview}>
          <input
            placeholder="Your name"
            value={reviewForm.name}
            onChange={(event) => setReviewForm((prev) => ({ ...prev, name: event.target.value }))}
            required
          />
          <textarea
            rows="3"
            placeholder="Share your review"
            value={reviewForm.comment}
            onChange={(event) => setReviewForm((prev) => ({ ...prev, comment: event.target.value }))}
            required
          />
          <select
            value={reviewForm.rating}
            onChange={(event) =>
              setReviewForm((prev) => ({ ...prev, rating: Number(event.target.value) }))
            }
          >
            <option value={5}>5</option>
            <option value={4}>4</option>
            <option value={3}>3</option>
            <option value={2}>2</option>
            <option value={1}>1</option>
          </select>
          <button type="submit">Submit Review</button>
          {reviewMessage && <p>{reviewMessage}</p>}
        </form>
      </section>

      <section>
        <div className="row-between">
          <h2>Related Products</h2>
          <Link to="/products">View all</Link>
        </div>
        <div className="product-grid">
          {related.map((item) => (
            <ProductCard key={item.id} product={item} />
          ))}
        </div>
      </section>
    </div>
  );
}

export default ProductDetailPage;