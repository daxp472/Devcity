export default function StatsCard({ title, value, subtitle, className, isSmall }) {
  if (isSmall) {
    return (
      <div className="bg-gray-50 rounded-lg p-4">
        <p className="text-xs text-gray-600 mb-1">{title}</p>
        <p className={`text-2xl font-bold ${className || 'text-gray-900'}`}>{value}</p>
        {subtitle && <p className="text-xs text-gray-500 mt-1">{subtitle}</p>}
      </div>
    );
  }

  return (
    <div className="bg-white rounded-lg shadow p-6">
      <p className="text-sm text-gray-600 mb-2">{title}</p>
      <p className={`text-4xl font-bold ${className || 'text-gray-900'}`}>{value}</p>
      {subtitle && <p className="text-sm text-gray-500 mt-2">{subtitle}</p>}
    </div>
  );
}
