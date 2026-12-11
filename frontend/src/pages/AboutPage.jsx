export default function AboutPage() {
  return (
    <div className="container" style={{ padding: "48px 20px", maxWidth: "860px" }}>
      <h1 style={{ fontSize: "2.2rem", fontWeight: 800, marginBottom: "14px" }}>
        About <span style={{ color: "var(--cw-blue)" }}>Clean</span>
        <span style={{ color: "var(--cw-green)" }}>Wave</span>
      </h1>
      <p style={{ fontSize: "1.05rem", color: "var(--cw-muted)", marginBottom: "24px" }}>
        CleanWave is dedicated to delivering high-performance, dependable cleaning and hygiene products for Indian households, offices, hospitals, and commercial facilities.
      </p>

      <div style={{ display: "grid", gridTemplateColumns: "repeat(auto-fit, minmax(240px, 1fr))", gap: "20px" }}>
        <div className="card" style={{ padding: "22px" }}>
          <h3 style={{ color: "var(--cw-blue)", marginBottom: "8px" }}>Quality Assurance</h3>
          <p style={{ fontSize: "0.92rem", color: "var(--cw-muted)" }}>
            Every batch is formulated for consistent cleaning power and surface safety.
          </p>
        </div>
        <div className="card" style={{ padding: "22px" }}>
          <h3 style={{ color: "var(--cw-green)", marginBottom: "8px" }}>Eco-Conscious</h3>
          <p style={{ fontSize: "0.92rem", color: "var(--cw-muted)" }}>
            We prioritize biodegradable surfactants and responsible packaging.
          </p>
        </div>
      </div>
    </div>
  );
}
