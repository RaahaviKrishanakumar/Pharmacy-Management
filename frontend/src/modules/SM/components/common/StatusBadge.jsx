function StatusBadge({ status }) {
  const normalized = status || 'Pending';

  if (normalized === 'Delivered') {
    return (
      <span className="inline-flex items-center px-3 py-1 rounded-full text-xs font-medium bg-green-100 text-green-700">
        Delivered
      </span>
    );
  }

  return (
    <span className="inline-flex items-center px-3 py-1 rounded-full text-xs font-medium bg-yellow-100 text-yellow-700">
      Pending
    </span>
  );
}

export default StatusBadge;

