export default function ReservationRow({ item, onDelete, onEdit }) {
  function handleDelete() {
    if (window.confirm(`Delete "${item.purpose}"?`)) onDelete(item.reservation_id);
  }

  // Format the date nicely
  const startDate = new Date(item.start_ts);
  const endDate = new Date(item.end_ts);
  const dateString = startDate.toLocaleDateString("en-US", { month: "short", day: "numeric", year: "numeric" });
  const timeString = `${startDate.toLocaleTimeString("en-US", { hour: "numeric", minute: "2-digit" })} - ${endDate.toLocaleTimeString("en-US", { hour: "numeric", minute: "2-digit" })}`;

  return (
    <tr>
      <td style={{ fontWeight: "500" }}>{item.purpose}</td>
      <td>{item.facility_name}</td>
      <td>
        <div>{item.resident_name}</div>
        <div style={{ fontSize: "0.75rem", color: "var(--color-text-muted)" }}>{item.purok_name}</div>
      </td>
      <td>
        <div>{dateString}</div>
        <div style={{ fontSize: "0.75rem", color: "var(--color-text-muted)" }}>{timeString}</div>
      </td>
      <td><span className={`badge ${item.status}`}>{item.status}</span></td>
      <td style={{ textAlign: "right" }}>
        <button onClick={() => onEdit(item)} className="btn-icon" title="Edit">
          {/* Pencil Icon */}
          <svg width="16" height="16" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round"><path d="M12 20h9"></path><path d="M16.5 3.5a2.121 2.121 0 0 1 3 3L7 19l-4 1 1-4L16.5 3.5z"></path></svg>
        </button>
        <button onClick={handleDelete} className="btn-icon" title="Delete" style={{ marginLeft: "0.5rem" }}>
          {/* Trash Icon */}
          <svg width="16" height="16" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round"><polyline points="3 6 5 6 21 6"></polyline><path d="M19 6v14a2 2 0 0 1-2 2H7a2 2 0 0 1-2-2V6m3 0V4a2 2 0 0 1 2-2h4a2 2 0 0 1 2 2v2"></path></svg>
        </button>
      </td>
    </tr>
  );
}