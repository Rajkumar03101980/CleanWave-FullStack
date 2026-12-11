import { useEffect, useState } from "react";
import { useParams, Link } from "react-router-dom";
import { ShoppingCart, ArrowLeft } from "lucide-react";
import { apiFetch, formatINR } from "../config/api";
import { useCart } from "../context/CartContext";

export default function ProductDetailsPage() {
  const { id } = useParams();
  const { addToCart } = useCart();
  const [product, setProduct] = useState(null);
  const [selectedVariant, setSelectedVariant] = useState("");
  const [quantity, setQuantity] = useState(1);
  const [loading, setLoading] = useState(true);
  const [addedMsg, setAddedMsg] = useState(false);

  useEffect(() => {
    apiFetch(`/api/products/${id}`)
      .then((res) => {
        setProduct(res.data);
        if (res.data?.variants?.length) {
          setSelectedVariant(res.data.variants[0]);
        }
      })
      .catch(() => setProduct(null))
      .finally(() => setLoading(false));
  }, [id]);

  if (loading) {
    return <div className="container" style={{ padding: "48px 20px" }}>Loading product...</div>;
  }

  if (!product) {
    return (
      <div className="container" style={{ padding: "48px 20px" }}>
        <p>Product not found.</p>
        <Link to="/shop" className="btn btn-outline" style={{ marginTop: "12px" }}>
          Back to Shop
        </Link>
      </div>
    );
  }

  const hasDiscount =
    product.discountedPrice !== null &&
    product.discountedPrice !== undefined &&
    product.discountedPrice < product.regularPrice;

  const price = hasDiscount ? product.discountedPrice : product.regularPrice;
  const outOfStock = product.stockQuantity <= 0 || product.status === "out_of_stock";

  const handleAdd = () => {
    addToCart(product, quantity, selectedVariant);
    setAddedMsg(true);
    setTimeout(() => setAddedMsg(false), 2000);
  };

  return (
    <div className="container" style={{ padding: "40px 20px" }}>
      <Link to="/shop" style={{ display: "inline-flex", alignItems: "center", gap: "6px", color: "var(--cw-blue)", marginBottom: "24px", fontWeight: 600 }}>
        <ArrowLeft size={16} /> Back to Shop
      </Link>

      <div
        style={{
          display: "grid",
          gridTemplateColumns: "repeat(auto-fit, minmax(300px, 1fr))",
          gap: "36px",
          alignItems: "start",
        }}
      >
        <div className="card" style={{ overflow: "hidden" }}>
          <img
            src={
              product.images?.[0] ||
              "https://images.unsplash.com/photo-1585421514738-01798e348b17?auto=format&fit=crop&w=800&q=80"
            }
            alt={product.name}
            style={{ width: "100%", maxHeight: "440px", objectFit: "cover", display: "block" }}
          />
        </div>

        <div>
          <span className="badge badge-blue" style={{ marginBottom: "10px" }}>
            {product.category?.name || "Cleaning"}
          </span>
          <h1 style={{ fontSize: "2rem", fontWeight: 800, marginBottom: "8px" }}>{product.name}</h1>
          <p style={{ fontSize: "0.85rem", color: "var(--cw-muted)", marginBottom: "16px" }}>
            SKU: {product.sku}
          </p>

          <div style={{ display: "flex", alignItems: "baseline", gap: "12px", marginBottom: "18px" }}>
            <span style={{ fontSize: "1.75rem", fontWeight: 800, color: "var(--cw-blue)" }}>
              {formatINR(price)}
            </span>
            {hasDiscount && (
              <span style={{ fontSize: "1rem", color: "#94a3b8", textDecoration: "line-through" }}>
                {formatINR(product.regularPrice)}
              </span>
            )}
          </div>

          <p style={{ color: "var(--cw-muted)", marginBottom: "24px" }}>{product.description}</p>

          {product.variants?.length > 0 && (
            <div style={{ marginBottom: "20px" }}>
              <label style={{ display: "block", fontWeight: 600, marginBottom: "6px" }}>
                Select Size / Variant
              </label>
              <select value={selectedVariant} onChange={(e) => setSelectedVariant(e.target.value)}>
                {product.variants.map((v) => (
                  <option key={v} value={v}>
                    {v}
                  </option>
                ))}
              </select>
            </div>
          )}

          <div style={{ display: "flex", gap: "12px", alignItems: "center", marginBottom: "20px" }}>
            <label style={{ fontWeight: 600 }}>Quantity:</label>
            <input
              type="number"
              min={1}
              max={Math.max(1, product.stockQuantity)}
              value={quantity}
              onChange={(e) => setQuantity(Math.max(1, parseInt(e.target.value, 10) || 1))}
              style={{ width: "90px" }}
            />
            <span className={outOfStock ? "badge badge-red" : "badge badge-green"}>
              {outOfStock ? "Out of Stock" : `${product.stockQuantity} in stock`}
            </span>
          </div>

          <button
            type="button"
            className="btn btn-primary"
            disabled={outOfStock}
            onClick={handleAdd}
            style={{ width: "100%", padding: "14px" }}
          >
            <ShoppingCart size={18} />
            {outOfStock ? "Out of Stock" : addedMsg ? "Added to Cart!" : "Add to Cart"}
          </button>
        </div>
      </div>
    </div>
  );
}
