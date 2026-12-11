import { useState } from "react";
import { Link, NavLink } from "react-router-dom";
import { ShoppingCart, Menu, X, Droplets, ShieldCheck } from "lucide-react";
import { useCart } from "../context/CartContext";

export default function Navbar() {
  const { totalItems } = useCart();
  const [menuOpen, setMenuOpen] = useState(false);

  const navLinks = [
    { to: "/", label: "Home" },
    { to: "/shop", label: "Shop All" },
    { to: "/categories", label: "Categories" },
    { to: "/about", label: "About Us" },
    { to: "/contact", label: "Contact Us" },
  ];

  return (
    <header
      style={{
        position: "sticky",
        top: 0,
        zIndex: 50,
        background: "#fff",
        borderBottom: "1px solid var(--cw-border)",
      }}
    >
      <div
        className="container"
        style={{
          display: "flex",
          alignItems: "center",
          justifyContent: "space-between",
          height: "68px",
        }}
      >
        <Link
          to="/"
          style={{
            display: "flex",
            alignItems: "center",
            gap: "10px",
            fontWeight: 800,
            fontSize: "1.35rem",
            color: "var(--cw-blue)",
          }}
        >
          <Droplets size={28} color="#16a34a" />
          <span>
            Clean<span style={{ color: "var(--cw-green)" }}>Wave</span>
          </span>
        </Link>

        <nav className="hide-mobile" style={{ display: "flex", gap: "24px", alignItems: "center" }}>
          {navLinks.map((item) => (
            <NavLink
              key={item.to}
              to={item.to}
              style={({ isActive }) => ({
                fontWeight: isActive ? 700 : 500,
                color: isActive ? "var(--cw-blue)" : "var(--cw-muted)",
                fontSize: "0.95rem",
              })}
            >
              {item.label}
            </NavLink>
          ))}
        </nav>

        <div style={{ display: "flex", alignItems: "center", gap: "14px" }}>
          <Link
            to="/admin"
            className="hide-mobile"
            style={{
              display: "inline-flex",
              alignItems: "center",
              gap: "6px",
              fontSize: "0.85rem",
              fontWeight: 600,
              color: "var(--cw-muted)",
              padding: "6px 10px",
              borderRadius: "6px",
              background: "var(--cw-surface)",
            }}
          >
            <ShieldCheck size={16} color="var(--cw-blue)" />
            Admin
          </Link>

          <Link
            to="/cart"
            style={{
              position: "relative",
              display: "inline-flex",
              alignItems: "center",
              gap: "6px",
              padding: "8px 14px",
              borderRadius: "8px",
              background: "#eff6ff",
              color: "var(--cw-blue)",
              fontWeight: 600,
            }}
          >
            <ShoppingCart size={18} />
            <span>Cart</span>
            {totalItems > 0 && (
              <span
                style={{
                  background: "var(--cw-green)",
                  color: "#fff",
                  borderRadius: "999px",
                  padding: "1px 7px",
                  fontSize: "0.75rem",
                }}
              >
                {totalItems}
              </span>
            )}
          </Link>

          <button
            type="button"
            onClick={() => setMenuOpen((prev) => !prev)}
            aria-label="Toggle menu"
            style={{
              display: "none",
              background: "transparent",
              border: "none",
              cursor: "pointer",
            }}
            className="mobile-menu-btn"
          >
            {menuOpen ? <X size={24} /> : <Menu size={24} />}
          </button>
        </div>
      </div>

      {menuOpen && (
        <div
          style={{
            padding: "14px 20px",
            borderTop: "1px solid var(--cw-border)",
            background: "#fff",
            display: "flex",
            flexDirection: "column",
            gap: "12px",
          }}
        >
          {navLinks.map((item) => (
            <Link
              key={item.to}
              to={item.to}
              onClick={() => setMenuOpen(false)}
              style={{ fontWeight: 600, color: "var(--cw-text)" }}
            >
              {item.label}
            </Link>
          ))}
          <Link to="/admin" onClick={() => setMenuOpen(false)} style={{ fontWeight: 600, color: "var(--cw-blue)" }}>
            Admin Dashboard
          </Link>
        </div>
      )}
    </header>
  );
}
