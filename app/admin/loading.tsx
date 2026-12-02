export default function AdminLoading() {
  return (
    <div>
      <div className="admin-cards" aria-hidden="true">
        {[0, 1, 2, 3].map((index) => (
          <div className="admin-card" key={index}>
            <div
              style={{
                height: 10,
                width: "55%",
                borderRadius: 4,
                background: "rgba(12,31,51,0.10)",
              }}
            />
            <div
              style={{
                height: 26,
                width: "35%",
                marginTop: 12,
                borderRadius: 6,
                background: "rgba(12,31,51,0.10)",
              }}
            />
          </div>
        ))}
      </div>
      <p className="admin-hint" role="status" aria-live="polite">
        Loading…
      </p>
    </div>
  );
}
