const COUNT = 12;

// Grey shapes where the videos will be
export default function Loading({ layout = "grid" }) {
  const card = { grid: "card", rows: "row", compact: "compact" }[layout];
  return (
    <div role="status">
      <span className="visually-hidden">Loading…</span>
      <ul className={`${layout} loading`} aria-hidden="true">
        {Array.from({ length: COUNT }, (_, index) => (
          <li key={index} className={`video ${card}`}>
            <div className="thumbnail" />
            <span className="avatar" />
            <div className="details">
              <span className="shape" />
              <span className="shape short" />
            </div>
          </li>
        ))}
      </ul>
    </div>
  );
}
