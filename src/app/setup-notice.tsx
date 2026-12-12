export function DatabaseSetupNotice() {
  return (
    <div className="setup-notice" role="status">
      <span className="eyebrow">Database setup required</span>
      <h2>Connect WebCraft to Neon.</h2>
      <p>Set DATABASE_URL and DIRECT_URL in your local environment, then run the database migration and seed commands in the README. Marketplace data and contact submissions will be enabled once the database is connected.</p>
    </div>
  );
}
