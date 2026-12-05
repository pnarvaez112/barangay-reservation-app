import { useEffect, useState } from "react";
import { getReservations, deleteReservation, getFacilities, getResidents, createReservation, updateReservation, getOfficials } from "./api.js";
import ReservationTable from "./components/ReservationTable.jsx";
import ReservationForm from "./components/ReservationForm.jsx";

export default function App() {
  const [items, setItems] = useState([]);
  const [residents, setResidents] = useState([]);
  const [facilities, setFacilities] = useState([]);
  const [officials, setOfficials] = useState([]);
  
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState("");
  const [search, setSearch] = useState("");
  const [statusFilter, setStatusFilter] = useState("All");
  
  const [isFormOpen, setIsFormOpen] = useState(false);
  const [editingItem, setEditingItem] = useState(null);
  
  const [currentTab, setCurrentTab] = useState("Reservations"); 

  useEffect(() => {
    Promise.all([getReservations(), getResidents(), getFacilities(), getOfficials()])
      .then(([resData, resList, facList, offList]) => {
        setItems(resData);
        setResidents(resList);
        setFacilities(facList);
        setOfficials(offList);
      })
      .catch((err) => setError(err.message))
      .finally(() => setLoading(false));
  }, []);

  async function handleDelete(id) {
    try {
      await deleteReservation(id);
      setItems(items.filter((item) => item.reservation_id !== id));
    } catch (err) {
      setError(err.message);
    }
  }

  async function handleSave(formData) {
    try {
      if (editingItem) {
        await updateReservation(editingItem.reservation_id, formData);
      } else {
        await createReservation(formData);
      }
      const freshData = await getReservations();
      setItems(freshData);
      setIsFormOpen(false);
      setEditingItem(null);
    } catch (err) {
      throw err;
    }
  }

  function handleEdit(item) {
    setEditingItem(item);
    setIsFormOpen(true);
  }

  const shown = items.filter((item) => {
    const matchesSearch = item.purpose.toLowerCase().includes(search.toLowerCase()) ||
                          item.resident_name.toLowerCase().includes(search.toLowerCase());
    const matchesStatus = statusFilter === "All" || item.status === statusFilter;
    return matchesSearch && matchesStatus;
  });

  const totalCount = items.length;
  const pendingCount = items.filter(i => i.status === "Pending").length;
  const approvedCount = items.filter(i => i.status === "Approved").length;
  const facilityCount = facilities.length;

  if (loading) return <div style={{ padding: "2rem" }}>Loading dashboard...</div>;
  if (error) return <div style={{ padding: "2rem", color: "red" }}>Error: {error}</div>;

  return (
    <div className="app-layout">
      {/* Sidebar */}
      <div className="sidebar">
        <h2>Barangay Bagumbayan Pequeño</h2>
        <p>Resident Portal</p>
        <div className="sidebar-nav">
          <a href="#" className={currentTab === "Reservations" ? "active" : ""} onClick={() => setCurrentTab("Reservations")}>
            Reservations <span className="count">{totalCount}</span>
          </a>
          <a href="#" className={currentTab === "Facilities" ? "active" : ""} onClick={() => setCurrentTab("Facilities")}>
            Facilities <span className="count">{facilityCount}</span>
          </a>
        </div>
      </div>

      {/* Main Content */}
      <div className="main-content">
        <div className="top-nav">
          <div className="top-nav-tabs">
            <span className={currentTab === "Reservations" ? "active" : ""} onClick={() => setCurrentTab("Reservations")}>Reservations</span>
            <span className={currentTab === "Facilities" ? "active" : ""} onClick={() => setCurrentTab("Facilities")}>Facilities</span>
          </div>
          
          {/* Button aligned perfectly to the right */}
          <div style={{ display: "flex", alignItems: "center" }}>
            {currentTab === "Reservations" && !isFormOpen && (
              <button 
                onClick={() => { setEditingItem(null); setIsFormOpen(true); }} 
                className="btn btn-primary"
                style={{ marginBottom: "0.75rem" }} /* Added inline margin to match the CSS */
              >
                Reserve Facility
              </button>
            )}
          </div>
        </div>

        {/* Page Content */}
        {currentTab === "Facilities" ? (
          <>
            <div className="page-header">
               <h1>Facilities</h1>
               <p>View and manage all available barangay venues.</p>
            </div>

            <div style={{ display: "grid", gridTemplateColumns: "repeat(auto-fill, minmax(300px, 1fr))", gap: "1.5rem", marginTop: "1rem" }}>
              {facilities.map(f => (
                <div key={f.facility_id} className="stat-card" style={{ padding: "1.5rem", display: "flex", flexDirection: "column", gap: "1rem" }}>
                  <div style={{ width: "48px", height: "48px", backgroundColor: "#eef2ff", color: "var(--color-primary)", borderRadius: "8px", display: "flex", alignItems: "center", justifyContent: "center", fontSize: "1.5rem" }}>
                    🏢
                  </div>
                  <div>
                    <h3 style={{ fontSize: "1.125rem", marginBottom: "0.25rem" }}>{f.facility_name}</h3>
                    <p style={{ fontSize: "0.875rem", color: "var(--color-text-muted)" }}>Available for reservation</p>
                  </div>
                  <button 
                    className="btn btn-secondary" 
                    style={{ marginTop: "auto", width: "100%" }}
                    onClick={() => { 
                      setCurrentTab("Reservations"); 
                      setEditingItem(null); 
                      setIsFormOpen(true); 
                    }}
                  >
                    Book this Venue
                  </button>
                </div>
              ))}
            </div>
          </>
        ) : isFormOpen ? (
          <div className="card" style={{ padding: "2rem" }}>
            <ReservationForm 
              onClose={() => { setIsFormOpen(false); setEditingItem(null); }}
              onSave={handleSave}
              initialData={editingItem}
              residents={residents}
              facilities={facilities}
              officials={officials}
            />
          </div>
        ) : (
          <>
            <div className="page-header">
              <h1>Facility Reservations</h1>
              <p>Browse resident bookings, review pending requests, and manage venue reservations.</p>
            </div>

            <div className="stats-grid-new">
              <div className="stat-card large-card">
                <p>Total Reservations</p>
                <h3 style={{ fontSize: "2.5rem", marginBottom: "1.5rem" }}>{totalCount}</h3>
                
                <div style={{ marginTop: "1rem" }}>
                  <h4 style={{ fontSize: "0.875rem", color: "var(--color-text-muted)", marginBottom: "1rem", fontWeight: "600" }}>Recent Activity</h4>
                  {items.slice(0, 3).map((item, idx) => (
                    <div key={idx} style={{ display: "flex", justifyContent: "space-between", borderBottom: "1px solid var(--color-border)", paddingBottom: "0.5rem", marginBottom: "0.5rem" }}>
                      <span style={{ fontSize: "0.875rem", fontWeight: "500" }}>{item.purpose}</span>
                      <span style={{ fontSize: "0.75rem", color: "var(--color-text-muted)" }}>{item.resident_name}</span>
                    </div>
                  ))}
                </div>
              </div>

              <div className="small-cards-stack">
                <div className="stat-card">
                  <p>Pending Review</p>
                  <h3>{pendingCount}</h3>
                </div>
                <div className="stat-card">
                  <p>Approved Bookings</p>
                  <h3>{approvedCount}</h3>
                </div>
                <div className="stat-card">
                  <p>Community Venues</p>
                  <h3>{facilityCount}</h3>
                </div>
              </div>
            </div>

            {/* COMBINED SEARCH AND FILTERS IN ONE LINE */}
            <div className="filters-container">
              <div className="search-wrapper">
                <svg className="search-icon" width="16" height="16" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round"><circle cx="11" cy="11" r="8"></circle><line x1="21" y1="21" x2="16.65" y2="16.65"></line></svg>
                <input
                  type="search"
                  className="search-bar"
                  placeholder="Search purpose, resident, or purok..."
                  value={search}
                  onChange={(e) => setSearch(e.target.value)}
                />
              </div>
              
              <div className="status-pills">
                {["All", "Pending", "Approved", "Completed", "Cancelled"].map(status => (
                  <button 
                    key={status}
                    className={`pill ${statusFilter === status ? "active" : ""}`}
                    onClick={() => setStatusFilter(status)}
                  >
                    {status}
                  </button>
                ))}
              </div>
            </div>

            <div className="table-card">
              <ReservationTable items={shown} onDelete={handleDelete} onEdit={handleEdit} />
            </div>
          </>
        )}
      </div>
    </div>
  );
}