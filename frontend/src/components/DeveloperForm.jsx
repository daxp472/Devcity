import { useState } from 'react';

export default function DeveloperForm({ onSubmit, loading }) {
  const [formData, setFormData] = useState({
    github_username: '',
    leetcode_username: '',
    hackerrank_username: '',
    stackoverflow_username: '',
    x_username: '',
    linkedin_username: '',
  });

  const platforms = [
    { key: 'github_username', label: 'GitHub', icon: '🐙', placeholder: 'torvalds' },
    { key: 'leetcode_username', label: 'LeetCode', icon: '💻', placeholder: 'username' },
    { key: 'hackerrank_username', label: 'HackerRank', icon: '🏆', placeholder: 'username' },
    { key: 'stackoverflow_username', label: 'Stack Overflow', icon: '📚', placeholder: 'username' },
    { key: 'x_username', label: 'X (Twitter)', icon: '🔥', placeholder: 'username' },
    { key: 'linkedin_username', label: 'LinkedIn', icon: '💼', placeholder: 'username' },
  ];

  const handleChange = (e) => {
    setFormData({
      ...formData,
      [e.target.name]: e.target.value,
    });
  };

  const handleSubmit = (e) => {
    e.preventDefault();
    onSubmit(formData);
    setFormData({
      github_username: '',
      leetcode_username: '',
      hackerrank_username: '',
      stackoverflow_username: '',
      x_username: '',
      linkedin_username: '',
    });
  };

  const hasAtLeastOne = Object.values(formData).some(value => value.trim() !== '');

  return (
    <form onSubmit={handleSubmit} className="space-y-6">
      <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
        {platforms.map((platform) => (
          <div key={platform.key}>
            <label htmlFor={platform.key} className="block text-sm font-medium text-gray-700 mb-2 flex items-center gap-2">
              <span className="text-xl">{platform.icon}</span>
              {platform.label}
            </label>
            <input
              type="text"
              id={platform.key}
              name={platform.key}
              value={formData[platform.key]}
              onChange={handleChange}
              className="w-full px-4 py-2 border border-gray-300 rounded-lg focus:ring-2 focus:ring-blue-500 focus:border-transparent outline-none transition"
              placeholder={platform.placeholder}
            />
          </div>
        ))}
      </div>

      <div className="bg-blue-50 border border-blue-200 rounded-lg p-4">
        <p className="text-sm text-blue-800">
          <span className="font-semibold">ℹ️ Note:</span> Connect at least one profile. After updating, you can edit again in 30 days.
        </p>
      </div>

      <button
        type="submit"
        disabled={loading || !hasAtLeastOne}
        className="w-full bg-blue-600 hover:bg-blue-700 disabled:bg-gray-400 disabled:cursor-not-allowed text-white font-medium py-3 rounded-lg transition flex items-center justify-center gap-2"
      >
        {loading ? (
          <>
            <div className="animate-spin h-5 w-5 border-2 border-white border-t-transparent rounded-full"></div>
            Linking Profiles...
          </>
        ) : (
          <>
            🔗 Link All Profiles
          </>
        )}
      </button>
    </form>
  );
}
