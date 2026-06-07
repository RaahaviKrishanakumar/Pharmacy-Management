function Toast({ message, type = 'success', onClose }) {
  if (!message) return null;

  const baseClasses =
    'fixed top-4 right-4 z-50 px-4 py-3 rounded-xl shadow-lg text-sm flex items-center gap-3';

  const styles =
    type === 'error'
      ? 'bg-red-50 text-red-700 border border-red-200'
      : 'bg-green-50 text-green-700 border border-green-200';

  return (
    <div className={`${baseClasses} ${styles}`}>
      <span className="font-medium">
        {type === 'error' ? 'Error' : 'Success'}
      </span>
      <span>{message}</span>
      <button
        onClick={onClose}
        className="ml-2 text-xs text-gray-500 hover:text-gray-700"
      >
        Close
      </button>
    </div>
  );
}

export default Toast;

