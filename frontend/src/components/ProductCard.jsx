import { Link } from "react-router-dom";
import { ShoppingCart } from "lucide-react";
import { formatINR } from "../config/api";
import { useCart } from "../context/CartContext";

export default function ProductCard({ product }) {
  const { addToCart } = useCart();

  const hasDiscount =
    product.discountedPrice !== null &&
    product.discountedPrice !== undefined &&
    product.discountedPrice < product.regularPrice;

  const displayPrice = hasDiscount ? product.discountedPrice : product.regularPrice;
  const outOfStock = product.stockQuantity <= 0 || product.status === "out_of_stock";

  return (
    <div className="card" style={{ overflow: "hidden", display: "flex", flexDirection: "column" }}>
      <Link to={`/product/${product._id}`} style={{ display: "block", background: "var(--cw-surface)" }}>
        <img
          src={
            product.images?.[0] ||
            "https://images.unsplash.com/photo-1585421514738-01798e348b17?auto=format&fit=crop&w=600&q=80"
          }
          alt={product.name}
          style={{ width: "100%", height: "210px", objectFit: "cover", display: "block" }}
        />
      </Link>

      <div style={{ padding: "16px", flex: 1, display: "flex", flexDirection: "column" }}>
        <div style={{ display: "flex", justifyContent: "space-between", alignItems: "center", marginBottom: "6px" }}>
          <span className="badge badge-blue">{product.category?.name || "Cleaning"}</span>
          {outOfStock ? (
            <span className="badge badge-red">Out of Stock</span>
          ) : (
            <span className="badge badge-green">In Stock</span>
          )}
        </div>

        <Link to={`/product/${product._id}`}>
          <h3 style={{ fontSize: "1.05rem", fontWeight: 700, marginBottom: "6px", color: "var(--cw-text)" }}>
            {product.name}
          </h3>
        </Link>

        <p
          style={{
            fontSize: "0.85rem",
            color: "var(--cw-muted)",
            marginBottom: "14px",
            display: "-webkit-box",
            WebkitLineClamp: 2,
            WebkitBoxOrient: "vertical",
            overflow: "hidden",
          }}
        >
          {product.description}
        </p>

        <div style={{ marginTop: "auto" }}>
          <div style={{ display: "flex", alignItems: "baseline", gap: "8px", marginBottom: "12px" }}>
            <span style={{ fontSize: "1.15rem", fontWeight: 800, color: "var(--cw-blue)" }}>
              {formatINR(displayPrice)}
            </span>
            {hasDiscount && (
              <span style={{ fontSize: "0.85rem", color: "#94a3b8", textDecoration: "line-through" }}>
                {formatINR(product.regularPrice)}
              </span>
            )}
          </div>

          <button
            type="button"
            className="btn btn-primary"
            style={{ width: "100%", opacity: outOfStock ? 0.5 : 1 }}
            disabled={outOfStock}
            onClick={() => addToCart(product, 1, product.variants?.[0] || "")}
          >
            <ShoppingCart size={16} />
            {outOfStock ? "Out of Stock" : "Add to Cart"}
          </button>
        </div>
      </div>
    </div>
  );
}
