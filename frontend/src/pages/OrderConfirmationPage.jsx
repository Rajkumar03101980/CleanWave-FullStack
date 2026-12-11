import { useLocation, Link } from "react-router-dom";
import { CheckCircle2 } from "lucide-react";
import { formatINR } from "../config/api";

export default function OrderConfirmationPage() {
  const { state } = useLocation();
  const order = state?.order;

  if (!order) {
    return (
      <div className="container" style={{ padding: "64px 20px", textAlign: "center" }}>
        <h2>No recent order found</h2>
        <Link to="/shop" className="btn btn-primary" style={{ marginTop: "16px" }}>
          Continue Shopping
        </Link>
      </div>
    );
  }

  return (
    <div className="container" style={{ padding: "48px 20px", maxWidth: "700px" }}>
      <div className="card" style={{ padding: "32px", textAlign: "center" }}>
        <CheckCircle2 size={56} color="#16a34a" style={{ margin: "0 auto 14px" }} />
        <h1 style={{ fontSize: "1.8rem", fontWeight: 800, marginBottom: "8px" }}>
          Order Confirmed!
        </h1>
        <p style={{ color: "var(--cw-muted)", marginBottom: "20px" }}>
          Thank you, <strong>{order.customerName}</strong>. Your order{" "}
          <strong>{order.orderNumber}</strong> has been saved.
        </p>

        <div
          style={{
            textAlign: "left",
            background: "var(--cw-surface)",
            padding: "16px",
            borderRadius: "8px",
            marginBottom: "24px",
          }}
        >
          <p><strong>Delivery Address:</strong> {order.address}, {order.city}, {order.state} - {order.pinCode}</p>
          <p style={{ marginTop: "6px" }}><strong>Total Amount:</strong> {formatINR(order.totalAmount)}</p>
          <p style={{ marginTop: "6px" }}><strong>Status:</strong> {order.status}</p>
        </div>

        <Link to="/shop" className="btn btn-primary">
          Continue Shopping
        </Link>
      </div>
    </div>
  );
}
