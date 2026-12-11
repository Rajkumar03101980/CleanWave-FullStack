import { useState } from "react";
import { useNavigate } from "react-router-dom";
import { useCart } from "../context/CartContext";
import { apiFetch, formatINR } from "../config/api";

export default function CheckoutPage() {
  const { items, subtotal, clearCart } = useCart();
  const navigate = useNavigate();

  const [form, setForm] = useState({
    customerName: "",
    mobile: "",
    email: "",
    address: "",
    city: "",
    state: "",
    pinCode: "",
  });
  const [submitting, setSubmitting] = useState(false);
  const [error, setError] = useState("");

  if (items.length === 0) {
    return (
      <div className="container" style={{ padding: "48px 20px", textAlign: "center" }}>
        <h2>Your cart is empty</h2>
        <p style={{ color: "var(--cw-muted)", marginTop: "8px" }}>
          Add items to your cart before checking out.
        </p>
      </div>
    );
  }

  const handleChange = (e) => {
    setForm((prev) => ({ ...prev, [e.target.name]: e.target.value }));
  };

  const handleSubmit = async (e) => {
    e.preventDefault();
    setError("");
    setSubmitting(true);

    try {
      const payload = {
        ...form,
        items: items.map((i) => ({
          productId: i.productId,
          quantity: i.quantity,
          variant: i.variant,
        })),
      };

      const res = await apiFetch("/api/orders", {
        method: "POST",
        body: JSON.stringify(payload),
      });

      clearCart();
      navigate("/order-confirmation", { state: { order: res.data } });
    } catch (err) {
      setError(err.message || "Failed to place order. Please try again.");
    } finally {
      setSubmitting(false);
    }
  };

  return (
    <div className="container" style={{ padding: "40px 20px" }}>
      <h1 style={{ fontSize: "2rem", fontWeight: 800, marginBottom: "24px" }}>Checkout</h1>

      <div style={{ display: "grid", gridTemplateColumns: "repeat(auto-fit, minmax(300px, 1fr))", gap: "28px", alignItems: "start" }}>
        <form onSubmit={handleSubmit} className="card" style={{ padding: "24px", display: "flex", flexDirection: "column", gap: "14px" }}>
          <h2 style={{ fontSize: "1.2rem", fontWeight: 700 }}>Delivery Details</h2>

          {error && (
            <div style={{ padding: "10px 14px", background: "#fee2e2", color: "#991b1b", borderRadius: "8px", fontSize: "0.9rem" }}>
              {error}
            </div>
          )}

          <input name="customerName" placeholder="Full Name" value={form.customerName} onChange={handleChange} required />
          <input name="mobile" placeholder="Mobile Number" value={form.mobile} onChange={handleChange} required />
          <input name="email" type="email" placeholder="Email Address" value={form.email} onChange={handleChange} required />
          <textarea name="address" placeholder="Delivery Address" rows={3} value={form.address} onChange={handleChange} required />

          <div style={{ display: "grid", gridTemplateColumns: "1fr 1fr", gap: "12px" }}>
            <input name="city" placeholder="City" value={form.city} onChange={handleChange} required />
            <input name="state" placeholder="State" value={form.state} onChange={handleChange} required />
          </div>
          <input name="pinCode" placeholder="PIN Code" value={form.pinCode} onChange={handleChange} required />

          <button type="submit" className="btn btn-success" disabled={submitting} style={{ marginTop: "8px", padding: "14px" }}>
            {submitting ? "Placing Order..." : `Confirm Order (${formatINR(subtotal)})`}
          </button>
        </form>

        <div className="card" style={{ padding: "24px" }}>
          <h2 style={{ fontSize: "1.2rem", fontWeight: 700, marginBottom: "16px" }}>Order Summary</h2>
          <div style={{ display: "flex", flexDirection: "column", gap: "12px", marginBottom: "16px" }}>
            {items.map((item) => (
              <div key={`${item.productId}-${item.variant}`} style={{ display: "flex", justifyContent: "space-between", fontSize: "0.95rem" }}>
                <span>
                  {item.name} {item.variant ? `(${item.variant})` : ""} × {item.quantity}
                </span>
                <span style={{ fontWeight: 600 }}>{formatINR(item.price * item.quantity)}</span>
              </div>
            ))}
          </div>
          <div style={{ borderTop: "1px solid var(--cw-border)", paddingTop: "12px", display: "flex", justifyContent: "space-between", fontWeight: 800, fontSize: "1.15rem" }}>
            <span>Total</span>
            <span style={{ color: "var(--cw-blue)" }}>{formatINR(subtotal)}</span>
          </div>
        </div>
      </div>
    </div>
  );
}
