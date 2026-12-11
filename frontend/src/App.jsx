
import { useEffect, useState } from "react";

function App() {
  const [enquiries, setEnquiries] = useState([]);
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    fetch("http://localhost:5000/api/enquiries")
      .then((response) => response.json())
      .then((data) => {
        setEnquiries(data);
        setLoading(false);
      })
      .catch((error) => {
        console.error("Error fetching enquiries:", error);
        setLoading(false);
      });
  }, []);

  return (
    <div style={{ padding: "30px", fontFamily: "Arial" }}>
      <h1>CleanWave Customer Enquiries</h1>

      {loading ? (
        <p>Loading enquiries...</p>
      ) : enquiries.length === 0 ? (
        <p>No enquiries found.</p>
      ) : (
        enquiries.map((enquiry) => (
          <div
            key={enquiry.id}
            style={{
              border: "1px solid #ccc",
              padding: "15px",
              marginBottom: "10px",
              borderRadius: "8px",
            }}
          >
            <h3>{enquiry.name}</h3>
            <p>Phone: {enquiry.phone}</p>
            <p>Message: {enquiry.message}</p>
          </div>
        ))
      )}
    </div>
  );
}

export default App;
