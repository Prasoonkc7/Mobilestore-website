import { useEffect, useMemo, useState } from "react";
import { useSearchParams } from "react-router-dom";
import { getProducts, getProductsWithMeta } from "../api";
import ProductCard from "../components/ProductCard";

function ProductsPage() {
  const [searchParams, setSearchParams] = useSearchParams();
  const [products, setProducts] = useState([]);
  const [catalog, setCatalog] = useState([]);
  const [meta, setMeta] = useState({ total: 0, page: 1, totalPages: 1 });

  const filters = useMemo(
    () => ({
      category: searchParams.get("category") || "",
      brand: searchParams.get("brand") || "",
      minPrice: searchParams.get("minPrice") || "",
      maxPrice: searchParams.get("maxPrice") || "",
      feature: searchParams.get("feature") || "",
      ram: searchParams.get("ram") || "",
      storage: searchParams.get("storage") || "",
      battery: searchParams.get("battery") || "",
      accessoryType: searchParams.get("accessoryType") || "",
      search: searchParams.get("search") || "",
      sort: searchParams.get("sort") || "popular",
      page: Number(searchParams.get("page") || 1),
      limit: 12
    }),
    [searchParams]
  );

  useEffect(() => {
    getProductsWithMeta(filters)
      .then((result) => {
        setProducts(result.items || []);
        setMeta({ total: result.total, page: result.page, totalPages: result.totalPages });
      })
      .catch(() => {
        setProducts([]);
        setMeta({ total: 0, page: 1, totalPages: 1 });
      });
  }, [filters]);

  useEffect(() => {
    getProducts({ limit: 100 })
      .then(setCatalog)
      .catch(() => setCatalog([]));
  }, []);

  const brands = useMemo(() => {
    return [...new Set(catalog.map((item) => item.brand))].sort((a, b) => a.localeCompare(b));
  }, [catalog]);

  const features = useMemo(() => {
    return [...new Set(catalog.flatMap((item) => item.features || []))].sort((a, b) =>
      a.localeCompare(b)
    );
  }, [catalog]);

  const updateFilter = (name, value) => {
    const next = new URLSearchParams(searchParams);
    if (!value && value !== 0) next.delete(name);
    else next.set(name, String(value));
    if (name !== "page") next.set("page", "1");
    setSearchParams(next);
  };

  const goToPage = (newPage) => {
    if (newPage < 1 || newPage > meta.totalPages) return;
    updateFilter("page", newPage);
  };

  return (
    <div className="page-stack">
      <div className="row-between">
        <h1>All Products</h1>
        <p className="muted">{meta.total} products found</p>
      </div>

      <div className="filters">
        <select value={filters.brand} onChange={(e) => updateFilter("brand", e.target.value)}>
          <option value="">All Brands</option>
          {brands.map((brand) => (
            <option key={brand} value={brand}>
              {brand}
            </option>
          ))}
        </select>

        <input
          type="number"
          placeholder="Min Price"
          value={filters.minPrice}
          onChange={(e) => updateFilter("minPrice", e.target.value)}
        />
        <input
          type="number"
          placeholder="Max Price"
          value={filters.maxPrice}
          onChange={(e) => updateFilter("maxPrice", e.target.value)}
        />

        <select value={filters.feature} onChange={(e) => updateFilter("feature", e.target.value)}>
          <option value="">Any Feature</option>
          {features.map((feature) => (
            <option key={feature} value={feature}>
              {feature}
            </option>
          ))}
        </select>

        <input
          placeholder="RAM (e.g. 8GB)"
          value={filters.ram}
          onChange={(e) => updateFilter("ram", e.target.value)}
        />
        <input
          placeholder="Storage (e.g. 256GB)"
          value={filters.storage}
          onChange={(e) => updateFilter("storage", e.target.value)}
        />
        <input
          placeholder="Battery (e.g. 5000mAh)"
          value={filters.battery}
          onChange={(e) => updateFilter("battery", e.target.value)}
        />
        <select
          value={filters.accessoryType}
          onChange={(e) => updateFilter("accessoryType", e.target.value)}
        >
          <option value="">Any Accessory Type</option>
          <option value="charger">Chargers</option>
          <option value="earphones">Earphones</option>
          <option value="smartwatch">Smartwatches</option>
          <option value="phone-accessory">Phone Accessories</option>
        </select>
        <select value={filters.sort} onChange={(e) => updateFilter("sort", e.target.value)}>
          <option value="popular">Popular</option>
          <option value="newest">Newest</option>
          <option value="price_asc">Price Low to High</option>
          <option value="price_desc">Price High to Low</option>
        </select>
      </div>

      <div className="product-grid">
        {products.map((product) => (
          <ProductCard key={product.id} product={product} />
        ))}
      </div>

      <div className="pagination">
        <button type="button" onClick={() => goToPage(meta.page - 1)} disabled={meta.page <= 1}>
          Previous
        </button>
        <span>
          Page {meta.page} of {meta.totalPages}
        </span>
        <button
          type="button"
          onClick={() => goToPage(meta.page + 1)}
          disabled={meta.page >= meta.totalPages}
        >
          Next
        </button>
      </div>
    </div>
  );
}

export default ProductsPage;