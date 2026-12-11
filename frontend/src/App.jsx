
import { useEffect, useState } from "react";

const API_URL =
  "https://cleanwave-backend-igh0.onrender.com/api/enquiries";

function App() {
  const [enquiries, setEnquiries] = useState([]);
  const [loading, setLoading] = useState(true);
  const [saving, setSaving] = useState(false);
  const [error, setError] = useState("");
  const [message, setMessage] = useState("");
  const [editingId, setEditingId] = useState(null);

  const [form, setForm] = useState({
    name: "",
    phone: "",
    message: "",
  });

  // GET - Load all enquiries
  const fetchEnquiries = async () => {
    try {
      setError("");

      const response = await fetch(API_URL);

      if (!response.ok) {
        throw new Error("Failed to load enquiries");
      }

      const data = await response.json();
      setEnquiries(data);
    } catch (err) {
      setError(err.message);
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => {
    fetchEnquiries();
  }, []);

  // Handle form input
  const handleChange = (e) => {
    setForm({
      ...form,
      [e.target.name]: e.target.value,
    });
  };

  // POST - Add enquiry / PUT - Update enquiry
  const handleSubmit = async (e) => {
    e.preventDefault();

    try {
      setSaving(true);
      setError("");
      setMessage("");

      const isEditing = editingId !== null;

      const response = await fetch(
        isEditing ? `${API_URL}/${editingId}` : API_URL,
        {
          method: isEditing ? "PUT" : "POST",
          headers: {
            "Content-Type": "application/json",
          },
          body: JSON.stringify(form),
        }
      );

      const data = await response.json();

      if (!response.ok) {
        throw new Error(data.message || "Operation failed");
      }

      setMessage(
        isEditing
          ? "Enquiry updated successfully!"
          : "Enquiry added successfully!"
      );

      setForm({ name: "", phone: "", message: "" });
      setEditingId(null);

      await fetchEnquiries();
    } catch (err) {
      setError(err.message);
    } finally {
      setSaving(false);
    }
  };

  // Load enquiry into edit form
  const handleEdit = (enquiry) => {
    setEditingId(enquiry.id);

    setForm({
      name: enquiry.name,
      phone: enquiry.phone,
      message: enquiry.message,
    });

    setMessage("");
    setError("");

    window.scrollTo({ top: 0, behavior: "smooth" });
  };

  // Cancel editing
  const handleCancel = () => {
    setEditingId(null);
    setForm({ name: "", phone: "", message: "" });
    setMessage("");
    setError("");
  };

  // DELETE - Remove enquiry
  const handleDelete = async (id) => {
    if (!window.confirm("Are you sure you want to delete this enquiry?")) {
      return;
    }

    try {
      setError("");
      setMessage("");

      const response = await fetch(`${API_URL}/${id}`, {
        method: "DELETE",
      });

      const data = await response.json();

      if (!response.ok) {
        throw new Error(data.message || "Delete failed");
      }

      setMessage("Enquiry deleted successfully!");

      if (editingId === id) {
        handleCancel();
      }

      await fetchEnquiries();
    } catch (err) {
      setError(err.message);
    }
  };

  return (
    <div
      style={{
        maxWidth: "900px",
        margin: "auto",
        padding: "30px",
        fontFamily: "Arial",
      }}
    >
      <h1>CleanWave Customer Enquiries</h1>

      <h2>{editingId ? "Edit Enquiry" : "Add New Enquiry"}</h2>

      <form onSubmit={handleSubmit}>
        <input
          type="text"
          name="name"
          placeholder="Customer Name"
          value={form.name}
          onChange={handleChange}
          required
          style={inputStyle}
        />

        <input
          type="tel"
          name="phone"
          placeholder="Phone Number"
          value={form.phone}
          onChange={handleChange}
          required
          style={inputStyle}
        />

        <textarea
          name="message"
          placeholder="Customer Message"
          value={form.message}
          onChange={handleChange}
          required
          style={inputStyle}
        />

        <button type="submit" disabled={saving} style={buttonStyle}>
          {saving
            ? "Please wait..."
            : editingId
              ? "Update Enquiry"
              : "Add Enquiry"}
        </button>

        {editingId && (
          <button
            type="button"
            onClick={handleCancel}
            style={buttonStyle}
          >
            Cancel
          </button>
        )}
      </form>

      {message && <p style={{ color: "green" }}>{message}</p>}
      {error && <p style={{ color: "red" }}>{error}</p>}

      <hr />

      <h2>Customer Enquiry List</h2>

      {loading ? (
        <p>Loading enquiries...</p>
      ) : enquiries.length === 0 ? (
        <p>No enquiries found.</p>
      ) : (
        enquiries.map((enquiry) => (
          <div key={enquiry.id} style={cardStyle}>
            <h3>{enquiry.name}</h3>
            <p>Phone: {enquiry.phone}</p>
            <p>Message: {enquiry.message}</p>

            <button
              onClick={() => handleEdit(enquiry)}
              style={buttonStyle}
            >
              Edit
            </button>

            <button
              onClick={() => handleDelete(enquiry.id)}
              style={{
                ...buttonStyle,
                backgroundColor: "#dc3545",
              }}
            >
              Delete
            </button>
          </div>
        ))
      )}
    </div>
  );
}

const inputStyle = {
  display: "block",
  width: "100%",
  boxSizing: "border-box",
  padding: "12px",
  marginBottom: "12px",
  borderRadius: "5px",
  border: "1px solid #ccc",
};

const buttonStyle = {
  padding: "10px 18px",
  margin: "5px",
  backgroundColor: "#087f5b",
  color: "white",
  border: "none",
  borderRadius: "5px",
  cursor: "pointer",
};

const cardStyle = {
  border: "1px solid #ccc",
  padding: "15px",
  marginBottom: "12px",
  borderRadius: "8px",
};

export default App;
