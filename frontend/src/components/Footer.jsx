import { Link } from "react-router-dom";
import { Droplets } from "lucide-react";

export default function Footer() {
  return (
    <footer
      style={{
        background: "#0f172a",
        color: "#cbd5e1",
        marginTop: "64px",
        padding: "48px 0 24px",
      }}
    >
      <div
        className="container"
        style={{
          display: "grid",
          gridTemplateColumns: "repeat(auto-fit, minmax(220px, 1fr))",
          gap: "32px",
          marginBottom: "32px",
        }}
      >
        <div>
          <div style={{ display: "flex", alignItems: "center", gap: "8px", color: "#fff", fontWeight: 800, fontSize: "1.2rem", marginBottom: "12px" }}>
            <Droplets size={22} color="#22c55e" />
            <span>CleanWave</span>
          </div>
          <p style={{ fontSize: "0.9rem", color: "#94a3b8" }}>
            Professional-grade, eco-conscious cleaning solutions for homes, offices, and commercial spaces across India.
          </p>
        </div>

        <div>
          <h4 style={{ color: "#fff", marginBottom: "12px" }}>Quick Links</h4>
          <div style={{ display: "flex", flexDirection: "column", gap: "8px", fontSize: "0.9rem" }}>
            <Link to="/shop">Shop All Products</Link>
            <Link to="/categories">Product Categories</Link>
            <Link to="/about">About Us</Link>
            <Link to="/contact">Contact & Enquiries</Link>
          </div>
        </div>

        <div>
          <h4 style={{ color: "#fff", marginBottom: "12px" }}>Customer Support</h4>
          <p style={{ fontSize: "0.9rem", color: "#94a3b8" }}>
            Email: support@cleanwave.in
            <br />
            Mon–Sat: 9:00 AM – 6:00 PM IST
          </p>
        </div>
      </div>

      <div
        className="container"
        style={{
          borderTop: "1px solid #1e293b",
          paddingTop: "20px",
          textAlign: "center",
          fontSize: "0.85rem",
          color: "#64748b",
        }}
      >
        © {new Date().getFullYear()} CleanWave. All rights reserved.
      </div>
    </footer>
  );
}
