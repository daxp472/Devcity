import React, { useState } from 'react';
import { useParams, useNavigate } from 'react-router-dom';
import api from '../lib/api';

const EditProfile = ({ developer, onClose, onSuccess }) => {
  const [selectedPlatform, setSelectedPlatform] = useState('github');
  const [username, setUsername] = useState('');
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState('');
  const [success, setSuccess] = useState('');

  const platforms = [
    { key: 'github', label: 'GitHub', icon: '🐙' },
    { key: 'leetcode', label: 'LeetCode', icon: '💻' },
    { key: 'hackerrank', label: 'HackerRank', icon: '🏆' },
    { key: 'stackoverflow', label: 'Stack Overflow', icon: '📚' },
    { key: 'x', label: 'X (Twitter)', icon: '🔥' },
    { key: 'linkedin', label: 'LinkedIn', icon: '💼' },
  ];

  const handleUpdatePlatform = async (e) => {
    e.preventDefault();
    if (!username.trim()) {
      setError('Username cannot be empty');
      return;
    }

    setLoading(true);
    setError('');
    setSuccess('');

    try {
      const response = await api.updatePlatformUsername(developer._id, {
        platform: selectedPlatform,
        username: username.trim()
      });

      if (response.success) {
        setSuccess(response.message);
        setUsername('');
        setTimeout(() => {
          if (onSuccess) onSuccess();
          if (onClose) onClose();
        }, 2000);
      } else {
        setError(response.error || 'Failed to update platform');
      }
    } catch (err) {
      setError(err.response?.data?.error || 'Failed to update platform');
    } finally {
      setLoading(false);
    }
  };

  // Check if profile is locked
  const isLocked = developer?.canEditAgainAt && new Date() < new Date(developer.canEditAgainAt);
  const daysRemaining = isLocked
    ? Math.ceil((new Date(developer.canEditAgainAt) - new Date()) / (1000 * 60 * 60 * 24))
    : 0;

  return (
    <div className="bg-white rounded-lg shadow-lg p-6 max-w-md mx-auto">
      <h3 className="text-xl font-bold text-gray-900 mb-4">Update Platform Username</h3>

      {isLocked && (
        <div className="mb-4 p-4 bg-yellow-50 border border-yellow-200 rounded-lg">
          <p className="text-yellow-800 text-sm">
            <span className="font-semibold">🔒 Profile Locked:</span> You can edit again in {daysRemaining} day{daysRemaining !== 1 ? 's' : ''}.
          </p>
        </div>
      )}

      {error && (
        <div className="mb-4 p-3 bg-red-50 border border-red-200 rounded text-red-700 text-sm">
          {error}
        </div>
      )}

      {success && (
        <div className="mb-4 p-3 bg-green-50 border border-green-200 rounded text-green-700 text-sm">
          ✅ {success}
        </div>
      )}

      <form onSubmit={handleUpdatePlatform}>
        <div className="mb-4">
          <label className="block text-sm font-medium text-gray-700 mb-3">
            Select Platform
          </label>
          <div className="grid grid-cols-3 gap-2">
            {platforms.map((p) => (
              <button
                key={p.key}
                type="button"
                onClick={() => setSelectedPlatform(p.key)}
                disabled={isLocked}
                className={`py-2 px-3 rounded transition text-center font-semibold text-sm ${
                  selectedPlatform === p.key
                    ? 'bg-blue-600 text-white'
                    : 'bg-gray-100 text-gray-700 hover:bg-gray-200'
                } disabled:opacity-50 disabled:cursor-not-allowed`}
              >
                <span className="block text-lg mb-1">{p.icon}</span>
                {p.label}
              </button>
            ))}
          </div>
        </div>

        <div className="mb-4">
          <label className="block text-sm font-medium text-gray-700 mb-2">
            {platforms.find(p => p.key === selectedPlatform)?.label} Username
          </label>
          <input
            type="text"
            value={username}
            onChange={(e) => setUsername(e.target.value)}
            disabled={isLocked}
            className="w-full px-4 py-2 border border-gray-300 rounded-lg focus:ring-2 focus:ring-blue-500 focus:border-transparent outline-none disabled:bg-gray-100 disabled:cursor-not-allowed transition"
            placeholder="Enter username"
          />
        </div>

        <div className="flex gap-2">
          <button
            type="submit"
            disabled={loading || isLocked}
            className="flex-1 bg-blue-600 hover:bg-blue-700 disabled:bg-gray-400 disabled:cursor-not-allowed text-white font-medium py-2 rounded-lg transition flex items-center justify-center gap-2"
          >
            {loading ? (
              <>
                <div className="animate-spin h-4 w-4 border-2 border-white border-t-transparent rounded-full"></div>
                Updating...
              </>
            ) : (
              <>✏️ Update</>
            )}
          </button>
          {onClose && (
            <button
              type="button"
              onClick={onClose}
              className="flex-1 bg-gray-200 hover:bg-gray-300 text-gray-800 font-medium py-2 rounded-lg transition"
            >
              Cancel
            </button>
          )}
        </div>
      </form>
    </div>
  );
};

export default EditProfile;
