import { Link } from "react-router-dom";
import { Trash2, Plus, Minus, ArrowRight } from "lucide-react";
import { useCart } from "../context/CartContext";
import { formatINR } from "../config/api";

export default function CartPage() {
  const { items, removeFromCart, updateQuantity, subtotal } = useCart();

  if (items.length === 0) {
    return (
      <div className="container" style={{ padding: "64px 20px", textAlign: "center" }}>
        <h1 style={{ fontSize: "2rem", fontWeight: 800, marginBottom: "12px" }}>Your Cart is Empty</h1>
        <p style={{ color: "var(--cw-muted)", marginBottom: "24px" }}>
          Add CleanWave products to your cart to get started.
        </p>
        <Link to="/shop" className="btn btn-primary">
          Browse Products
        </Link>
      </div>
    );
  }

  return (
    <div className="container" style={{ padding: "40px 20px" }}>
      <h1 style={{ fontSize: "2rem", fontWeight: 800, marginBottom: "24px" }}>Shopping Cart</h1>

      <div style={{ display: "grid", gridTemplateColumns: "repeat(auto-fit, minmax(300px, 1fr))", gap: "28px", alignItems: "start" }}>
        <div style={{ display: "flex", flexDirection: "column", gap: "14px" }}>
          {items.map((item) => (
            <div
              key={`${item.productId}-${item.variant}`}
              className="card"
              style={{ padding: "16px", display: "flex", gap: "16px", alignItems: "center", justifyContent: "space-between", flexWrap: "wrap" }}
            >
              <div style={{ display: "flex", gap: "14px", alignItems: "center" }}>
                <img
                  src={
                    item.image ||
                    "https://images.unsplash.com/photo-1585421514738-01798e348b17?auto=format&fit=crop&w=200&q=80"
                  }
                  alt={item.name}
                  style={{ width: "72px", height: "72px", objectFit: "cover", borderRadius: "8px" }}
                />
                <div>
                  <h3 style={{ fontSize: "1rem", fontWeight: 700 }}>{item.name}</h3>
                  {item.variant && (
                    <p style={{ fontSize: "0.85rem", color: "var(--cw-muted)" }}>Variant: {item.variant}</p>
                  )}
                  <p style={{ fontWeight: 700, color: "var(--cw-blue)", marginTop: "4px" }}>
                    {formatINR(item.price)}
                  </p>
                </div>
              </div>

              <div style={{ display: "flex", alignItems: "center", gap: "10px" }}>
                <button
                  type="button"
                  className="btn btn-outline"
                  style={{ padding: "6px 10px" }}
                  onClick={() => updateQuantity(item.productId, item.variant, item.quantity - 1)}
                >
                  <Minus size={14} />
                </button>
                <span style={{ fontWeight: 700, minWidth: "24px", textAlign: "center" }}>
                  {item.quantity}
                </span>
                <button
                  type="button"
                  className="btn btn-outline"
                  style={{ padding: "6px 10px" }}
                  onClick={() => updateQuantity(item.productId, item.variant, item.quantity + 1)}
                >
                  <Plus size={14} />
                </button>
                <button
                  type="button"
                  className="btn btn-danger"
                  style={{ padding: "6px 10px" }}
                  onClick={() => removeFromCart(item.productId, item.variant)}
                  aria-label="Remove item"
                >
                  <Trash2 size={14} />
                </button>
              </div>
            </div>
          ))}
        </div>

        <div className="card" style={{ padding: "24px" }}>
          <h2 style={{ fontSize: "1.25rem", fontWeight: 800, marginBottom: "16px" }}>Order Summary</h2>
          <div style={{ display: "flex", justifyContent: "space-between", marginBottom: "12px", color: "var(--cw-muted)" }}>
            <span>Subtotal</span>
            <span style={{ fontWeight: 700, color: "var(--cw-text)" }}>{formatINR(subtotal)}</span>
          </div>
          <div style={{ display: "flex", justifyContent: "space-between", marginBottom: "20px", fontSize: "1.15rem", fontWeight: 800 }}>
            <span>Total</span>
            <span style={{ color: "var(--cw-blue)" }}>{formatINR(subtotal)}</span>
          </div>
          <Link to="/checkout" className="btn btn-success" style={{ width: "100%" }}>
            Proceed to Checkout <ArrowRight size={18} />
          </Link>
        </div>
      </div>
    </div>
  );
}
