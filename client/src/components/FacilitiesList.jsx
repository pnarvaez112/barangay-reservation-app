export default function FacilitiesList({ facilities }) {
  return (
    <div className="card" style={{ padding: "2rem" }}>
      <h1>Barangay Facilities</h1>
      <p style={{ color: "var(--color-text-muted)", marginBottom: "1.5rem" }}>List of venues that can be reserved.</p>
      
      <div style={{ display: "grid", gridTemplateColumns: "1fr 1fr", gap: "1rem" }}>
        {facilities.map(f => (
          <div key={f.facility_id} style={{ border: "1px solid var(--color-border)", padding: "1.5rem", borderRadius: "8px" }}>
            <h3>{f.facility_name}</h3>
            <p style={{ fontSize: "0.875rem", color: "var(--color-text-muted)" }}>Available for reservations</p>
          </div>
        ))}
      </div>
    </div>
  );
}