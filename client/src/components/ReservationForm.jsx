import { useState, useEffect } from "react";

export default function ReservationForm({ onClose, onSave, initialData, residents, facilities, officials }) {
  const [formData, setFormData] = useState({
    resident_id: "",
    facility_id: "",
    official_id: "",
    purpose: "",
    start_ts: "",
    end_ts: "",
    status: "Pending"
  });
  const [error, setError] = useState("");

  useEffect(() => {
    if (initialData) {
      setFormData({
        resident_id: initialData.resident_id || "",
        facility_id: initialData.facility_id || "",
        official_id: initialData.official_id || "",
        purpose: initialData.purpose || "",
        start_ts: initialData.start_ts ? initialData.start_ts.slice(0, 16) : "", 
        end_ts: initialData.end_ts ? initialData.end_ts.slice(0, 16) : "",
        status: initialData.status || "Pending"
      });
    }
  }, [initialData]);

  function handleChange(e) {
    setFormData({ ...formData, [e.target.name]: e.target.value });
  }

  async function handleSubmit(e) {
    e.preventDefault();
    setError("");
    
    if (new Date(formData.end_ts) <= new Date(formData.start_ts)) {
      setError("End time must be after start time.");
      return;
    }
    if (formData.purpose.trim() === "") {
      setError("Purpose cannot be empty.");
      return;
    }

    try {
      await onSave(formData);
    } catch (err) {
      setError(err.message || "Failed to save.");
    }
  }

  return (
    <div>
      <h2 style={{ marginBottom: "1.5rem", fontSize: "1.25rem", fontWeight: "600" }}>
        {initialData ? "Edit Reservation" : "New Reservation"}
      </h2>
      
      {error && <div className="alert-error">{error}</div>}

      <form onSubmit={handleSubmit}>
        <div className="form-group">
          <label className="form-label">Resident *</label>
          <select name="resident_id" className="form-select" value={formData.resident_id} onChange={handleChange} required>
            <option value="">Choose a resident</option>
            {residents.map(r => <option key={r.resident_id} value={r.resident_id}>{r.first_name} {r.last_name}</option>)}
          </select>
        </div>

        <div className="form-group">
          <label className="form-label">Facility *</label>
          <select name="facility_id" className="form-select" value={formData.facility_id} onChange={handleChange} required>
            <option value="">Choose a facility</option>
            {facilities.map(f => <option key={f.facility_id} value={f.facility_id}>{f.facility_name}</option>)}
          </select>
        </div>

        <div className="form-group">
          <label className="form-label">Official (Required for Approved/Completed)</label>
          <select name="official_id" className="form-select" value={formData.official_id} onChange={handleChange}>
            <option value="">None / Pending</option>
            {officials.map(o => <option key={o.official_id} value={o.official_id}>{o.official_name}</option>)}
          </select>
        </div>

        <div className="form-group">
          <label className="form-label">Purpose *</label>
          <input name="purpose" type="text" className="form-input" value={formData.purpose} onChange={handleChange} required maxLength="200" />
        </div>

        <div className="form-row">
          <div className="form-group">
            <label className="form-label">Start Time *</label>
            <input name="start_ts" type="datetime-local" className="form-input" value={formData.start_ts} onChange={handleChange} required />
          </div>
          <div className="form-group">
            <label className="form-label">End Time *</label>
            <input name="end_ts" type="datetime-local" className="form-input" value={formData.end_ts} onChange={handleChange} required />
          </div>
        </div>

        <div className="form-group">
          <label className="form-label">Status *</label>
          <select name="status" className="form-select" value={formData.status} onChange={handleChange} required>
            <option value="Pending">Pending</option>
            <option value="Approved">Approved</option>
            <option value="Rejected">Rejected</option>
            <option value="Cancelled">Cancelled</option>
            <option value="Completed">Completed</option>
          </select>
        </div>

        <div style={{ display: "flex", gap: "1rem", marginTop: "2rem" }}>
          <button type="submit" className="btn btn-primary">Save Reservation</button>
          <button type="button" onClick={onClose} className="btn btn-secondary">Cancel</button>
        </div>
      </form>
    </div>
  );
}