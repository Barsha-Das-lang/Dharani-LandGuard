function StatCard({ title, value, description, change }) {
  return (
    <div className="stat-card">
      <p className="stat-title">{title}</p>

      <h2 className="stat-value">{value}</h2>

      <div className="stat-bottom">
        <span>{change}</span>
        <p>{description}</p>
      </div>
    </div>
  );
}

export default StatCard;
