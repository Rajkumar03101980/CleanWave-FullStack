import { useEffect, useState } from "react";
import { Link } from "react-router-dom";
import { apiFetch } from "../config/api";

export default function CategoriesPage() {
  const [categories, setCategories] = useState([]);
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    apiFetch("/api/categories")
      .then((res) => setCategories(res.data || []))
      .catch(() => setCategories([]))
      .finally(() => setLoading(false));
  }, []);

  return (
    <div className="container" style={{ padding: "40px 20px" }}>
      <h1 style={{ fontSize: "2rem", fontWeight: 800, marginBottom: "8px" }}>Product Categories</h1>
      <p style={{ color: "var(--cw-muted)", marginBottom: "28px" }}>
        Browse CleanWave solutions organized by cleaning application.
      </p>

      {loading ? (
        <p>Loading categories...</p>
      ) : categories.length === 0 ? (
        <div className="card" style={{ padding: "32px", textAlign: "center", color: "var(--cw-muted)" }}>
          No categories found.
        </div>
      ) : (
        <div className="grid-products">
          {categories.map((cat) => (
            <Link
              key={cat._id}
              to={`/shop?category=${cat._id}`}
              className="card"
              style={{ padding: "24px", display: "block" }}
            >
              <h3 style={{ color: "var(--cw-blue)", fontSize: "1.2rem", marginBottom: "8px" }}>
                {cat.name}
              </h3>
              <p style={{ color: "var(--cw-muted)", fontSize: "0.92rem" }}>
                {cat.description || "Explore products in this category."}
              </p>
            </Link>
          ))}
        </div>
      )}
    </div>
  );
}
