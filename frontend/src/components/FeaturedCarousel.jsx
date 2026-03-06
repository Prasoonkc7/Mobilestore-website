import { useEffect, useState } from "react";
import { Link } from "react-router-dom";

function FeaturedCarousel({ products }) {
  const [index, setIndex] = useState(0);

  useEffect(() => {
    if (!products.length) return undefined;
    const timer = setInterval(() => {
      setIndex((prev) => (prev + 1) % products.length);
    }, 3500);

    return () => clearInterval(timer);
  }, [products.length]);

  if (!products.length) return null;

  const current = products[index];

  return (
    <section className="carousel">
      <div className="carousel-image-wrap">
        <img src={current.image} alt={current.name} />
      </div>
      <div className="carousel-info">
        <p className="tag">Featured Product</p>
        <h2>{current.name}</h2>
        <p>NPR {current.price.toLocaleString()}</p>
        <Link to={`/products/${current.id}`}>View Details</Link>
      </div>
    </section>
  );
}

export default FeaturedCarousel;