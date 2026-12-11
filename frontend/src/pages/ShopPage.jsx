import { useEffect, useState } from "react";
import { useSearchParams } from "react-router-dom";
import { apiFetch } from "../config/api";
import ProductCard from "../components/ProductCard";

export default function ShopPage() {
  const [searchParams, setSearchParams] = useSearchParams();
  const [products, setProducts] = useState([]);
  const [categories, setCategories] = useState([]);
  const [search, setSearch] = useState(searchParams.get("search") || "");
  const [selectedCategory, setSelectedCategory] = useState(searchParams.get("category") || "");
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    apiFetch("/api/categories")
      .then((res) => setCategories(res.data || []))
      .catch(() => setCategories([]));
  }, []);

  useEffect(() => {
    setLoading(true);
    const params = new URLSearchParams();
    if (selectedCategory) params.set("category", selectedCategory);
    if (search.trim()) params.set("search", search.trim());

    apiFetch(`/api/products?${params.toString()}`)
      .then((res) => setProducts(res.data || []))
      .catch(() => setProducts([]))
      .finally(() => setLoading(false));
  }, [selectedCategory, search]);

  const handleCategoryChange = (catId) => {
    setSelectedCategory(catId);
    if (catId) {
      setSearchParams({ category: catId });
    } else {
      setSearchParams({});
    }
  };

  return (
    <div className="container" style={{ padding: "40px 20px" }}>
      <h1 style={{ fontSize: "2rem", fontWeight: 800, marginBottom: "8px" }}>Shop All Products</h1>
      <p style={{ color: "var(--cw-muted)", marginBottom: "24px" }}>
        Explore our complete range of CleanWave cleaning and hygiene products.
      </p>

      <div
        style={{
          display: "grid",
          gridTemplateColumns: "repeat(auto-fit, minmax(220px, 1fr))",
          gap: "14px",
          marginBottom: "28px",
        }}
      >
        <input
          type="text"
          placeholder="Search by product name or SKU..."
          value={search}
          onChange={(e) => setSearch(e.target.value)}
        />
        <select value={selectedCategory} onChange={(e) => handleCategoryChange(e.target.value)}>
          <option value="">All Categories</option>
          {categories.map((cat) => (
            <option key={cat._id} value={cat._id}>
              {cat.name}
            </option>
          ))}
        </select>
      </div>

      {loading ? (
        <p style={{ color: "var(--cw-muted)" }}>Loading products...</p>
      ) : products.length === 0 ? (
        <div className="card" style={{ padding: "40px", textAlign: "center", color: "var(--cw-muted)" }}>
          No matching products found.
        </div>
      ) : (
        <div className="grid-products">
          {products.map((product) => (
            <ProductCard key={product._id} product={product} />
          ))}
        </div>
      )}
    </div>
  );
}
