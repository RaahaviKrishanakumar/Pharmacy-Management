import './ExpiryAlertBanner.css';

/**
 * ExpiryAlertBanner - Shows summary of expired and expiring-soon medicines on the dashboard.
 * Uses pharmacy color palette: red tint for expired, yellow for expiring soon.
 */
export default function ExpiryAlertBanner({ data }) {
  if (!data) return null;

  const { expired = [], expiringWithin30Days = [], summary = {} } = data;
  const totalAlerts = (summary.expiredCount || 0) + (summary.highRiskCount || 0) + (summary.mediumRiskCount || 0);

  if (totalAlerts === 0) {
    return (
      <div className="expiry-banner expiry-banner-safe">
        <span className="banner-icon">✓</span>
        <span>No expiry alerts. All medicines are within safe dates.</span>
      </div>
    );
  }

  return (
    <div className="expiry-banner expiry-banner-alert">
      <div className="banner-header">
        <span className="banner-icon">⚠</span>
        <strong>Expiry Alerts</strong>
      </div>
      <div className="banner-summary">
        {summary.expiredCount > 0 && (
          <span className="badge badge-expired">{summary.expiredCount} Expired</span>
        )}
        {summary.highRiskCount > 0 && (
          <span className="badge badge-high">{summary.highRiskCount} High Risk (0–14 days)</span>
        )}
        {summary.mediumRiskCount > 0 && (
          <span className="badge badge-medium">{summary.mediumRiskCount} Medium Risk (15–50 days)</span>
        )}
      </div>
      {(expired.length > 0 || expiringWithin30Days.length > 0) && (
        <div className="banner-details">
          {expired.length > 0 && (
            <div className="detail-group">
              <strong>Expired:</strong>
              <ul>
                {expired.slice(0, 5).map((m) => (
                  <li key={m._id}>{m.name} — Expired</li>
                ))}
                {expired.length > 5 && <li>+{expired.length - 5} more</li>}
              </ul>
            </div>
          )}
          {expiringWithin30Days.length > 0 && (
            <div className="detail-group">
              <strong>Expiring soon:</strong>
              <ul>
                {expiringWithin30Days.slice(0, 5).map((m) => (
                  <li key={m._id}>
                    {m.name} — {m.daysUntilExpiry} days ({m.riskLevel})
                  </li>
                ))}
                {expiringWithin30Days.length > 5 && (
                  <li>+{expiringWithin30Days.length - 5} more</li>
                )}
              </ul>
            </div>
          )}
        </div>
      )}
    </div>
  );
}
