import { useEffect, useState } from "react";
import { Navigate } from "react-router-dom";
import { LogOut, Plus, Trash2, Edit2 } from "lucide-react";
import { useAuth } from "../../context/AuthContext";
import { apiFetch, formatINR } from "../../config/api";

export default function AdminDashboardPage() {
  const { isAuthenticated, admin, logout } = useAuth();
  const [tab, setTab] = useState("overview");
  const [stats, setStats] = useState(null);
  const [products, setProducts] = useState([]);
  const [categories, setCategories] = useState([]);
  const [orders, setOrders] = useState([]);
  const [enquiries, setEnquiries] = useState([]);
  const [error, setError] = useState("");

  // Category form
  const [catName, setCatName] = useState("");
  const [catDesc, setCatDesc] = useState("");

  // Product form
  const [editingId, setEditingId] = useState(null);
  const [prodForm, setProdForm] = useState({
    name: "",
    sku: "",
    category: "",
    description: "",
    imageUrl: "",
    regularPrice: "",
    discountedPrice: "",
    variants: "",
    stockQuantity: "10",
    status: "active",
  });

  const loadAll = async () => {
    try {
      const [statsRes, prodRes, catRes, ordRes, enqRes] = await Promise.all([
        apiFetch("/api/admin/stats"),
        apiFetch("/api/products?all=true"),
        apiFetch("/api/categories?all=true"),
        apiFetch("/api/orders"),
        apiFetch("/api/enquiries"),
      ]);
      setStats(statsRes.data);
      setProducts(prodRes.data || []);
      setCategories(catRes.data || []);
      setOrders(ordRes.data || []);
      setEnquiries(Array.isArray(enqRes) ? enqRes : []);
    } catch (err) {
      setError(err.message);
    }
  };

  useEffect(() => {
    if (isAuthenticated) loadAll();
  }, [isAuthenticated]);

  if (!isAuthenticated) {
    return <Navigate to="/admin/login" replace />;
  }

  const handleAddCategory = async (e) => {
    e.preventDefault();
    setError("");
    try {
      await apiFetch("/api/categories", {
        method: "POST",
        body: JSON.stringify({ name: catName, description: catDesc }),
      });
      setCatName("");
      setCatDesc("");
      loadAll();
    } catch (err) {
      setError(err.message);
    }
  };

  const handleDeleteCategory = async (id) => {
    if (!confirm("Delete this category?")) return;
    try {
      await apiFetch(`/api/categories/${id}`, { method: "DELETE" });
      loadAll();
    } catch (err) {
      setError(err.message);
    }
  };

  const handleSaveProduct = async (e) => {
    e.preventDefault();
    setError("");
    const payload = {
      name: prodForm.name,
      sku: prodForm.sku,
      category: prodForm.category,
      description: prodForm.description,
      images: prodForm.imageUrl ? [prodForm.imageUrl] : [],
      regularPrice: Number(prodForm.regularPrice),
      discountedPrice: prodForm.discountedPrice ? Number(prodForm.discountedPrice) : null,
      variants: prodForm.variants
        ? prodForm.variants.split(",").map((v) => v.trim()).filter(Boolean)
        : [],
      stockQuantity: Number(prodForm.stockQuantity),
      status: prodForm.status,
    };

    try {
      if (editingId) {
        await apiFetch(`/api/products/${editingId}`, {
          method: "PUT",
          body: JSON.stringify(payload),
        });
      } else {
        await apiFetch("/api/products", {
          method: "POST",
          body: JSON.stringify(payload),
        });
      }
      setEditingId(null);
      setProdForm({
        name: "",
        sku: "",
        category: "",
        description: "",
        imageUrl: "",
        regularPrice: "",
        discountedPrice: "",
        variants: "",
        stockQuantity: "10",
        status: "active",
      });
      loadAll();
    } catch (err) {
      setError(err.message);
    }
  };

  const startEditProduct = (p) => {
    setEditingId(p._id);
    setProdForm({
      name: p.name,
      sku: p.sku,
      category: p.category?._id || p.category || "",
      description: p.description,
      imageUrl: p.images?.[0] || "",
      regularPrice: String(p.regularPrice),
      discountedPrice: p.discountedPrice ? String(p.discountedPrice) : "",
      variants: (p.variants || []).join(", "),
      stockQuantity: String(p.stockQuantity),
      status: p.status || "active",
    });
    setTab("products");
  };

  const handleDeleteProduct = async (id) => {
    if (!confirm("Delete this product?")) return;
    try {
      await apiFetch(`/api/products/${id}`, { method: "DELETE" });
      loadAll();
    } catch (err) {
      setError(err.message);
    }
  };

  const handleOrderStatus = async (orderId, status) => {
    try {
      await apiFetch(`/api/orders/${orderId}/status`, {
        method: "PUT",
        body: JSON.stringify({ status }),
      });
      loadAll();
    } catch (err) {
      setError(err.message);
    }
  };

  return (
    <div className="container" style={{ padding: "32px 20px" }}>
      <div style={{ display: "flex", justifyContent: "space-between", alignItems: "center", flexWrap: "wrap", gap: "12px", marginBottom: "24px" }}>
        <div>
          <h1 style={{ fontSize: "1.8rem", fontWeight: 800 }}>Admin Dashboard</h1>
          <p style={{ color: "var(--cw-muted)", fontSize: "0.9rem" }}>
            Signed in as {admin?.email}
          </p>
        </div>
        <button type="button" className="btn btn-outline" onClick={logout}>
          <LogOut size={16} /> Logout
        </button>
      </div>

      {error && (
        <div style={{ padding: "12px", background: "#fee2e2", color: "#991b1b", borderRadius: "8px", marginBottom: "16px" }}>
          {error}
        </div>
      )}

      <div style={{ display: "flex", gap: "10px", flexWrap: "wrap", marginBottom: "24px" }}>
        {["overview", "products", "categories", "orders", "enquiries"].map((t) => (
          <button
            key={t}
            type="button"
            className={`btn ${tab === t ? "btn-primary" : "btn-outline"}`}
            onClick={() => setTab(t)}
            style={{ textTransform: "capitalize" }}
          >
            {t}
          </button>
        ))}
      </div>

      {tab === "overview" && stats && (
        <div style={{ display: "grid", gridTemplateColumns: "repeat(auto-fit, minmax(200px, 1fr))", gap: "16px" }}>
          <div className="card" style={{ padding: "20px" }}>
            <p style={{ color: "var(--cw-muted)", fontSize: "0.85rem" }}>Total Products</p>
            <h2 style={{ fontSize: "1.8rem", color: "var(--cw-blue)" }}>{stats.totalProducts}</h2>
          </div>
          <div className="card" style={{ padding: "20px" }}>
            <p style={{ color: "var(--cw-muted)", fontSize: "0.85rem" }}>Total Orders</p>
            <h2 style={{ fontSize: "1.8rem", color: "var(--cw-green)" }}>{stats.totalOrders}</h2>
          </div>
          <div className="card" style={{ padding: "20px" }}>
            <p style={{ color: "var(--cw-muted)", fontSize: "0.85rem" }}>Total Revenue</p>
            <h2 style={{ fontSize: "1.8rem", color: "var(--cw-blue)" }}>{formatINR(stats.totalRevenue)}</h2>
          </div>
          <div className="card" style={{ padding: "20px" }}>
            <p style={{ color: "var(--cw-muted)", fontSize: "0.85rem" }}>Customer Enquiries</p>
            <h2 style={{ fontSize: "1.8rem", color: "var(--cw-text)" }}>{stats.totalEnquiries}</h2>
          </div>
        </div>
      )}

      {tab === "categories" && (
        <div style={{ display: "grid", gridTemplateColumns: "repeat(auto-fit, minmax(280px, 1fr))", gap: "24px" }}>
          <form onSubmit={handleAddCategory} className="card" style={{ padding: "20px", display: "flex", flexDirection: "column", gap: "12px" }}>
            <h3>Add Category</h3>
            <input placeholder="Category Name" value={catName} onChange={(e) => setCatName(e.target.value)} required />
            <textarea placeholder="Description" rows={3} value={catDesc} onChange={(e) => setCatDesc(e.target.value)} />
            <button type="submit" className="btn btn-primary">
              <Plus size={16} /> Add Category
            </button>
          </form>

          <div style={{ display: "flex", flexDirection: "column", gap: "10px" }}>
            {categories.map((c) => (
              <div key={c._id} className="card" style={{ padding: "14px", display: "flex", justifyContent: "space-between", alignItems: "center" }}>
                <div>
                  <strong>{c.name}</strong>
                  <p style={{ fontSize: "0.85rem", color: "var(--cw-muted)" }}>{c.description}</p>
                </div>
                <button type="button" className="btn btn-danger" style={{ padding: "6px 10px" }} onClick={() => handleDeleteCategory(c._id)}>
                  <Trash2 size={14} />
                </button>
              </div>
            ))}
          </div>
        </div>
      )}

      {tab === "products" && (
        <div style={{ display: "grid", gridTemplateColumns: "repeat(auto-fit, minmax(300px, 1fr))", gap: "24px", alignItems: "start" }}>
          <form onSubmit={handleSaveProduct} className="card" style={{ padding: "20px", display: "flex", flexDirection: "column", gap: "10px" }}>
            <h3>{editingId ? "Edit Product" : "Add New Product"}</h3>
            <input placeholder="Product Name" value={prodForm.name} onChange={(e) => setProdForm({ ...prodForm, name: e.target.value })} required />
            <input placeholder="SKU (e.g. CW-FLR-500)" value={prodForm.sku} onChange={(e) => setProdForm({ ...prodForm, sku: e.target.value })} required />
            <select value={prodForm.category} onChange={(e) => setProdForm({ ...prodForm, category: e.target.value })} required>
              <option value="">Select Category</option>
              {categories.map((c) => (
                <option key={c._id} value={c._id}>{c.name}</option>
              ))}
            </select>
            <textarea placeholder="Description" rows={3} value={prodForm.description} onChange={(e) => setProdForm({ ...prodForm, description: e.target.value })} required />
            <input placeholder="Image URL" value={prodForm.imageUrl} onChange={(e) => setProdForm({ ...prodForm, imageUrl: e.target.value })} />
            <div style={{ display: "grid", gridTemplateColumns: "1fr 1fr", gap: "10px" }}>
              <input type="number" placeholder="Regular Price (INR)" value={prodForm.regularPrice} onChange={(e) => setProdForm({ ...prodForm, regularPrice: e.target.value })} required />
              <input type="number" placeholder="Discounted Price" value={prodForm.discountedPrice} onChange={(e) => setProdForm({ ...prodForm, discountedPrice: e.target.value })} />
            </div>
            <input placeholder="Variants (comma separated, e.g. 500ml, 1L, 5L)" value={prodForm.variants} onChange={(e) => setProdForm({ ...prodForm, variants: e.target.value })} />
            <div style={{ display: "grid", gridTemplateColumns: "1fr 1fr", gap: "10px" }}>
              <input type="number" placeholder="Stock Quantity" value={prodForm.stockQuantity} onChange={(e) => setProdForm({ ...prodForm, stockQuantity: e.target.value })} required />
              <select value={prodForm.status} onChange={(e) => setProdForm({ ...prodForm, status: e.target.value })}>
                <option value="active">Active</option>
                <option value="draft">Draft</option>
                <option value="out_of_stock">Out of Stock</option>
              </select>
            </div>
            <button type="submit" className="btn btn-success">
              {editingId ? "Update Product" : "Create Product"}
            </button>
          </form>

          <div style={{ display: "flex", flexDirection: "column", gap: "10px" }}>
            {products.map((p) => (
              <div key={p._id} className="card" style={{ padding: "14px", display: "flex", justifyContent: "space-between", alignItems: "center", gap: "10px" }}>
                <div>
                  <strong>{p.name}</strong> <span className="badge badge-gray">{p.sku}</span>
                  <p style={{ fontSize: "0.85rem", color: "var(--cw-muted)" }}>
                    {formatINR(p.discountedPrice ?? p.regularPrice)} • Stock: {p.stockQuantity}
                  </p>
                </div>
                <div style={{ display: "flex", gap: "8px" }}>
                  <button type="button" className="btn btn-outline" style={{ padding: "6px 10px" }} onClick={() => startEditProduct(p)}>
                    <Edit2 size={14} />
                  </button>
                  <button type="button" className="btn btn-danger" style={{ padding: "6px 10px" }} onClick={() => handleDeleteProduct(p._id)}>
                    <Trash2 size={14} />
                  </button>
                </div>
              </div>
            ))}
          </div>
        </div>
      )}

      {tab === "orders" && (
        <div style={{ display: "flex", flexDirection: "column", gap: "12px" }}>
          {orders.map((o) => (
            <div key={o._id} className="card" style={{ padding: "16px", display: "flex", justifyContent: "space-between", flexWrap: "wrap", gap: "12px", alignItems: "center" }}>
              <div>
                <strong>{o.orderNumber}</strong> — {o.customerName} ({o.mobile})
                <p style={{ fontSize: "0.85rem", color: "var(--cw-muted)" }}>
                  {o.address}, {o.city}, {o.state} - {o.pinCode}
                </p>
                <p style={{ fontWeight: 700, color: "var(--cw-blue)", marginTop: "4px" }}>
                  {formatINR(o.totalAmount)} ({o.items.length} items)
                </p>
              </div>
              <select
                value={o.status}
                onChange={(e) => handleOrderStatus(o._id, e.target.value)}
                style={{ width: "160px" }}
              >
                <option value="pending">Pending</option>
                <option value="confirmed">Confirmed</option>
                <option value="shipped">Shipped</option>
                <option value="delivered">Delivered</option>
                <option value="cancelled">Cancelled</option>
              </select>
            </div>
          ))}
        </div>
      )}

      {tab === "enquiries" && (
        <div style={{ display: "flex", flexDirection: "column", gap: "10px" }}>
          {enquiries.map((enq) => (
            <div key={enq.id} className="card" style={{ padding: "14px" }}>
              <strong>{enq.name}</strong> ({enq.phone})
              <p style={{ fontSize: "0.9rem", color: "var(--cw-muted)", marginTop: "4px" }}>{enq.message}</p>
            </div>
          ))}
        </div>
      )}
    </div>
  );
}
