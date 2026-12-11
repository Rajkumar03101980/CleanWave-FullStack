import { useEffect, useState } from "react";
import { Link } from "react-router-dom";
import { ArrowRight, ShieldCheck, Sparkles, Truck } from "lucide-react";
import { apiFetch } from "../config/api";
import ProductCard from "../components/ProductCard";

export default function HomePage() {
  const [products, setProducts] = useState([]);
  const [categories, setCategories] = useState([]);
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    Promise.all([
      apiFetch("/api/products").catch(() => ({ data: [] })),
      apiFetch("/api/categories").catch(() => ({ data: [] })),
    ]).then(([prodRes, catRes]) => {
      setProducts((prodRes.data || []).slice(0, 4));
      setCategories((catRes.data || []).slice(0, 6));
      setLoading(false);
    });
  }, []);

  return (
    <div>
      {/* Hero Section */}
      <section
        style={{
          background: "linear-gradient(135deg, #eff6ff 0%, #f0fdf4 100%)",
          padding: "72px 0",
          borderBottom: "1px solid var(--cw-border)",
        }}
      >
        <div className="container" style={{ maxWidth: "820px", textAlign: "center" }}>
          <span className="badge badge-green" style={{ marginBottom: "14px" }}>
            Trusted Cleaning Solutions
          </span>
          <h1
            style={{
              fontSize: "clamp(2rem, 4vw, 3rem)",
              fontWeight: 800,
              color: "var(--cw-text)",
              lineHeight: 1.2,
              marginBottom: "16px",
            }}
          >
            Spotless Spaces, <span style={{ color: "var(--cw-blue)" }}>Healthier</span>{" "}
            <span style={{ color: "var(--cw-green)" }}>Living</span>
          </h1>
          <p style={{ fontSize: "1.1rem", color: "var(--cw-muted)", marginBottom: "28px" }}>
            Discover CleanWave’s commercial-grade and home-safe disinfectants, surface cleaners, and hygiene essentials delivered across India.
          </p>
          <div style={{ display: "flex", gap: "14px", justifyContent: "center", flexWrap: "wrap" }}>
            <Link to="/shop" className="btn btn-primary">
              Shop All Products <ArrowRight size={18} />
            </Link>
            <Link to="/contact" className="btn btn-outline">
              Bulk & Business Enquiries
            </Link>
          </div>
        </div>
      </section>

      {/* Value Props */}
      <section className="container" style={{ padding: "48px 20px" }}>
        <div
          style={{
            display: "grid",
            gridTemplateColumns: "repeat(auto-fit, minmax(240px, 1fr))",
            gap: "20px",
          }}
        >
          <div className="card" style={{ padding: "22px", display: "flex", gap: "14px", alignItems: "flex-start" }}>
            <Sparkles color="#0b5ed7" size={28} />
            <div>
              <h3 style={{ fontSize: "1rem", marginBottom: "4px" }}>Lab-Tested Formulas</h3>
              <p style={{ fontSize: "0.88rem", color: "var(--cw-muted)" }}>
                High-efficacy cleaning agents safe for daily home and office use.
              </p>
            </div>
          </div>
          <div className="card" style={{ padding: "22px", display: "flex", gap: "14px", alignItems: "flex-start" }}>
            <Truck color="#16a34a" size={28} />
            <div>
              <h3 style={{ fontSize: "1rem", marginBottom: "4px" }}>Pan-India Delivery</h3>
              <p style={{ fontSize: "0.88rem", color: "var(--cw-muted)" }}>
                Fast dispatch and reliable shipping to your doorstep.
              </p>
            </div>
          </div>
          <div className="card" style={{ padding: "22px", display: "flex", gap: "14px", alignItems: "flex-start" }}>
            <ShieldCheck color="#0b5ed7" size={28} />
            <div>
              <h3 style={{ fontSize: "1rem", marginBottom: "4px" }}>Direct Manufacturer Pricing</h3>
              <p style={{ fontSize: "0.88rem", color: "var(--cw-muted)" }}>
                Transparent INR pricing with bulk & retail pack options.
              </p>
            </div>
          </div>
        </div>
      </section>

      {/* Categories */}
      {categories.length > 0 && (
        <section className="container" style={{ padding: "24px 20px 48px" }}>
          <div style={{ display: "flex", justifyContent: "space-between", alignItems: "center", marginBottom: "20px" }}>
            <h2 style={{ fontSize: "1.6rem", fontWeight: 800 }}>Shop by Category</h2>
            <Link to="/categories" style={{ color: "var(--cw-blue)", fontWeight: 600 }}>
              View All →
            </Link>
          </div>
          <div style={{ display: "grid", gridTemplateColumns: "repeat(auto-fill, minmax(180px, 1fr))", gap: "16px" }}>
            {categories.map((cat) => (
              <Link
                key={cat._id}
                to={`/shop?category=${cat._id}`}
                className="card"
                style={{ padding: "18px", textAlign: "center", fontWeight: 700, color: "var(--cw-blue)" }}
              >
                {cat.name}
              </Link>
            ))}
          </div>
        </section>
      )}

      {/* Featured Products */}
      <section className="container" style={{ padding: "16px 20px 32px" }}>
        <div style={{ display: "flex", justifyContent: "space-between", alignItems: "center", marginBottom: "20px" }}>
          <h2 style={{ fontSize: "1.6rem", fontWeight: 800 }}>Featured Products</h2>
          <Link to="/shop" style={{ color: "var(--cw-blue)", fontWeight: 600 }}>
            Browse All →
          </Link>
        </div>

        {loading ? (
          <p style={{ color: "var(--cw-muted)" }}>Loading products...</p>
        ) : products.length === 0 ? (
          <div className="card" style={{ padding: "32px", textAlign: "center", color: "var(--cw-muted)" }}>
            No products available yet. Add products from the Admin Dashboard.
          </div>
        ) : (
          <div className="grid-products">
            {products.map((product) => (
              <ProductCard key={product._id} product={product} />
            ))}
          </div>
        )}
      </section>
    </div>
  );
}
