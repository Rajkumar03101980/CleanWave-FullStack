import { useEffect, useState } from "react";
import { apiFetch } from "../config/api";

export default function ContactPage() {
  const [enquiries, setEnquiries] = useState([]);
  const [loading, setLoading] = useState(true);
  const [form, setForm] = useState({ name: "", phone: "", message: "" });
  const [submitting, setSubmitting] = useState(false);
  const [statusMsg, setStatusMsg] = useState("");

  const loadEnquiries = () => {
    apiFetch("/api/enquiries")
      .then((data) => {
        setEnquiries(Array.isArray(data) ? data : []);
      })
      .catch(() => setEnquiries([]))
      .finally(() => setLoading(false));
  };

  useEffect(() => {
    loadEnquiries();
  }, []);

  const handleSubmit = async (e) => {
    e.preventDefault();
    setSubmitting(true);
    setStatusMsg("");
    try {
      await apiFetch("/api/enquiries", {
        method: "POST",
        body: JSON.stringify(form),
      });
      setForm({ name: "", phone: "", message: "" });
      setStatusMsg("Enquiry submitted successfully!");
      loadEnquiries();
    } catch (err) {
      setStatusMsg(err.message || "Failed to submit enquiry");
    } finally {
      setSubmitting(false);
    }
  };

  return (
    <div className="container" style={{ padding: "40px 20px" }}>
      <h1 style={{ fontSize: "2rem", fontWeight: 800, marginBottom: "8px" }}>Contact & Customer Enquiries</h1>
      <p style={{ color: "var(--cw-muted)", marginBottom: "28px" }}>
        Have a question about bulk orders or CleanWave products? Send us an enquiry.
      </p>

      <div style={{ display: "grid", gridTemplateColumns: "repeat(auto-fit, minmax(300px, 1fr))", gap: "28px", alignItems: "start" }}>
        <form onSubmit={handleSubmit} className="card" style={{ padding: "24px", display: "flex", flexDirection: "column", gap: "14px" }}>
          <h2 style={{ fontSize: "1.2rem", fontWeight: 700 }}>Send an Enquiry</h2>
          {statusMsg && (
            <div style={{ padding: "10px", borderRadius: "8px", background: "#eff6ff", color: "var(--cw-blue)", fontSize: "0.9rem" }}>
              {statusMsg}
            </div>
          )}
          <input
            placeholder="Your Name"
            value={form.name}
            onChange={(e) => setForm((p) => ({ ...p, name: e.target.value }))}
            required
          />
          <input
            placeholder="Phone Number"
            value={form.phone}
            onChange={(e) => setForm((p) => ({ ...p, phone: e.target.value }))}
            required
          />
          <textarea
            placeholder="Your Message"
            rows={4}
            value={form.message}
            onChange={(e) => setForm((p) => ({ ...p, message: e.target.value }))}
            required
          />
          <button type="submit" className="btn btn-primary" disabled={submitting}>
            {submitting ? "Submitting..." : "Submit Enquiry"}
          </button>
        </form>

        <div>
          <h2 style={{ fontSize: "1.2rem", fontWeight: 700, marginBottom: "14px" }}>Recent Customer Enquiries</h2>
          {loading ? (
            <p style={{ color: "var(--cw-muted)" }}>Loading enquiries...</p>
          ) : enquiries.length === 0 ? (
            <p style={{ color: "var(--cw-muted)" }}>No enquiries found.</p>
          ) : (
            <div style={{ display: "flex", flexDirection: "column", gap: "12px" }}>
              {enquiries.map((enq) => (
                <div key={enq.id} className="card" style={{ padding: "16px" }}>
                  <h3 style={{ fontSize: "1rem", fontWeight: 700 }}>{enq.name}</h3>
                  <p style={{ fontSize: "0.88rem", color: "var(--cw-muted)" }}>Phone: {enq.phone}</p>
                  <p style={{ marginTop: "6px", fontSize: "0.95rem" }}>{enq.message}</p>
                </div>
              ))}
            </div>
          )}
        </div>
      </div>
    </div>
  );
}
