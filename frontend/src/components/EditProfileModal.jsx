import { useState, useEffect } from 'react';
import { updatePlatform } from '../lib/api';

export default function EditProfileModal({ developer, onClose, onSuccess }) {
  const [formData, setFormData] = useState({
    github_username: developer.github_username || '',
    leetcode_username: developer.leetcode_username || '',
    hackerrank_username: developer.hackerrank_username || '',
    stackoverflow_tag: developer.stackoverflow_tag || '',
    x_username: developer.x_username || '',
    linkedin_username: developer.linkedin_username || '',
  });

  const [loading, setLoading] = useState(false);
  const [error, setError] = useState('');
  const [canEdit, setCanEdit] = useState(true);
  const [daysUntilEdit, setDaysUntilEdit] = useState(0);

  useEffect(() => {
    // Check 30-day cooldown
    if (developer.lastAnalysis) {
      const lastAnalysisDate = new Date(developer.lastAnalysis);
      const thirtyDaysLater = new Date(lastAnalysisDate.getTime() + 30 * 24 * 60 * 60 * 1000);
      const now = new Date();

      if (now < thirtyDaysLater) {
        setCanEdit(false);
        const daysRemaining = Math.ceil((thirtyDaysLater - now) / (24 * 60 * 60 * 1000));
        setDaysUntilEdit(daysRemaining);
      }
    }
  }, [developer]);

  const handleChange = (e) => {
    const { name, value } = e.target;
    setFormData(prev => ({
      ...prev,
      [name]: value
    }));
  };

  const handleSubmit = async (e) => {
    e.preventDefault();
    setError('');
    setLoading(true);

    try {
      await updatePlatform(developer._id, formData);
      onSuccess();
      onClose();
    } catch (err) {
      setError(err.response?.data?.message || 'Failed to update profile');
    } finally {
      setLoading(false);
    }
  };

  return (
    <div className="fixed inset-0 bg-black bg-opacity-50 flex items-center justify-center z-50" onClick={onClose}>
      <div 
        className="bg-white rounded-lg shadow-xl max-w-md w-full mx-4"
        onClick={(e) => e.stopPropagation()}
      >
        <div className="p-6">
          <h2 className="text-lg font-bold text-gray-900 mb-2">Edit Developer Profile</h2>
          
          {!canEdit && (
            <div className="mb-4 p-3 bg-yellow-50 border border-yellow-200 rounded text-sm text-yellow-800">
              ⏱️ You can edit again in <strong>{daysUntilEdit} days</strong> (30-day cooldown)
            </div>
          )}

          {error && (
            <div className="mb-4 p-3 bg-red-50 border border-red-200 rounded text-sm text-red-800">
              {error}
            </div>
          )}

          <form onSubmit={handleSubmit} className="space-y-4">
            <div>
              <label className="block text-sm font-medium text-gray-700 mb-1">GitHub</label>
              <input
                type="text"
                name="github_username"
                value={formData.github_username}
                onChange={handleChange}
                placeholder="github username"
                disabled={!canEdit || loading}
                className="w-full px-3 py-2 border border-gray-300 rounded-lg focus:outline-none focus:ring-2 focus:ring-blue-500 disabled:bg-gray-100"
              />
            </div>

            <div>
              <label className="block text-sm font-medium text-gray-700 mb-1">LeetCode</label>
              <input
                type="text"
                name="leetcode_username"
                value={formData.leetcode_username}
                onChange={handleChange}
                placeholder="leetcode username"
                disabled={!canEdit || loading}
                className="w-full px-3 py-2 border border-gray-300 rounded-lg focus:outline-none focus:ring-2 focus:ring-blue-500 disabled:bg-gray-100"
              />
            </div>

            <div>
              <label className="block text-sm font-medium text-gray-700 mb-1">HackerRank</label>
              <input
                type="text"
                name="hackerrank_username"
                value={formData.hackerrank_username}
                onChange={handleChange}
                placeholder="hackerrank username"
                disabled={!canEdit || loading}
                className="w-full px-3 py-2 border border-gray-300 rounded-lg focus:outline-none focus:ring-2 focus:ring-blue-500 disabled:bg-gray-100"
              />
            </div>

            <div>
              <label className="block text-sm font-medium text-gray-700 mb-1">StackOverflow</label>
              <input
                type="text"
                name="stackoverflow_tag"
                value={formData.stackoverflow_tag}
                onChange={handleChange}
                placeholder="stackoverflow tag/id"
                disabled={!canEdit || loading}
                className="w-full px-3 py-2 border border-gray-300 rounded-lg focus:outline-none focus:ring-2 focus:ring-blue-500 disabled:bg-gray-100"
              />
            </div>

            <div>
              <label className="block text-sm font-medium text-gray-700 mb-1">X (Twitter)</label>
              <input
                type="text"
                name="x_username"
                value={formData.x_username}
                onChange={handleChange}
                placeholder="x handle"
                disabled={!canEdit || loading}
                className="w-full px-3 py-2 border border-gray-300 rounded-lg focus:outline-none focus:ring-2 focus:ring-blue-500 disabled:bg-gray-100"
              />
            </div>

            <div>
              <label className="block text-sm font-medium text-gray-700 mb-1">LinkedIn</label>
              <input
                type="text"
                name="linkedin_username"
                value={formData.linkedin_username}
                onChange={handleChange}
                placeholder="linkedin username"
                disabled={!canEdit || loading}
                className="w-full px-3 py-2 border border-gray-300 rounded-lg focus:outline-none focus:ring-2 focus:ring-blue-500 disabled:bg-gray-100"
              />
            </div>

            <div className="flex gap-3 pt-4">
              <button
                type="button"
                onClick={onClose}
                className="flex-1 px-4 py-2 border border-gray-300 text-gray-700 rounded-lg hover:bg-gray-50 font-medium"
              >
                Cancel
              </button>
              <button
                type="submit"
                disabled={!canEdit || loading}
                className="flex-1 px-4 py-2 bg-blue-600 text-white rounded-lg hover:bg-blue-700 disabled:bg-gray-400 font-medium"
              >
                {loading ? 'Saving...' : 'Save Changes'}
              </button>
            </div>
          </form>
        </div>
      </div>
    </div>
  );
}
