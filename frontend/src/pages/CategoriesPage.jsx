import { useEffect, useMemo, useState } from "react";
import { Link } from "react-router-dom";
import { getProducts } from "../api";

const categoryMeta = {
  smartphone: {
    title: "Smartphones",
    description: "Flagship and budget smartphones with 5G and fast charging."
  },
  accessory: {
    title: "Accessories",
    description: "Chargers, power banks, cases, and more essentials."
  },
  wearable: {
    title: "Wearables",
    description: "Smartwatch, earbuds, and fitness-focused gadgets."
  }
};

function CategoriesPage() {
  const [products, setProducts] = useState([]);

  useEffect(() => {
    getProducts()
      .then(setProducts)
      .catch(() => setProducts([]));
  }, []);

  const categoryCounts = useMemo(() => {
    return products.reduce((acc, product) => {
      acc[product.category] = (acc[product.category] || 0) + 1;
      return acc;
    }, {});
  }, [products]);

  return (
    <div className="page-stack">
      <h1>Browse Categories</h1>
      <div className="category-overview-grid">
        {Object.entries(categoryMeta).map(([key, meta]) => (
          <article key={key} className="category-overview-card">
            <h2>{meta.title}</h2>
            <p>{meta.description}</p>
            <p className="muted">{categoryCounts[key] || 0} items available</p>
            <Link to={`/products?category=${key}`}>Shop {meta.title}</Link>
          </article>
        ))}
      </div>
    </div>
  );
}

export default CategoriesPage;