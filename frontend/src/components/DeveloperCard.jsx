import { useState } from 'react';
import EditProfileModal from './EditProfileModal';
import api from '../lib/api';

export default function DeveloperCard({
  developer,
  onAnalyze,
  onDelete,
  onViewReport,
  onEditSuccess,
}) {
  const [showEditModal, setShowEditModal] = useState(false);
  const getLevelColor = (level) => {
    switch (level) {
      case 'Expert':
        return 'bg-yellow-100 text-yellow-800';
      case 'Advanced':
        return 'bg-purple-100 text-purple-800';
      case 'Intermediate':
        return 'bg-blue-100 text-blue-800';
      case 'Beginner':
        return 'bg-green-100 text-green-800';
      default:
        return 'bg-gray-100 text-gray-800';
    }
  };

  const getStatusColor = (status) => {
    switch (status) {
      case 'completed':
        return 'text-green-600';
      case 'analyzing':
        return 'text-blue-600';
      case 'failed':
        return 'text-red-600';
      default:
        return 'text-gray-600';
    }
  };

  return (
    <div className="bg-white rounded-lg shadow p-6 hover:shadow-lg transition">
      <div className="flex items-start justify-between mb-4">
        <div>
          <h3 className="text-lg font-bold text-gray-900">Developer Profile</h3>
          <p className="text-sm text-gray-500 mt-1">
            {developer.github_username && `GitHub: ${developer.github_username}`}
          </p>
        </div>
        <span className={`px-3 py-1 rounded-full text-sm font-semibold ${getLevelColor(developer.developer_level)}`}>
          {developer.developer_level}
        </span>
      </div>

      <div className="grid grid-cols-2 gap-4 mb-4">
        <div className="bg-blue-50 p-3 rounded-lg">
          <p className="text-xs text-gray-600">DevScore</p>
          <p className="text-2xl font-bold text-blue-600">{developer.devScore || 0}</p>
        </div>
        <div className="bg-green-50 p-3 rounded-lg">
          <p className="text-xs text-gray-600">Quality</p>
          <p className="text-2xl font-bold text-green-600">{developer.quality_score || 0}%</p>
        </div>
      </div>

      <div className="mb-4 flex gap-2 flex-wrap">
        {developer.leetcode_username && (
          <span className="px-2 py-1 bg-gray-100 text-gray-700 text-xs rounded">
            LeetCode
          </span>
        )}
        {developer.x_username && (
          <span className="px-2 py-1 bg-gray-100 text-gray-700 text-xs rounded">
            X
          </span>
        )}
        {developer.linkedin_username && (
          <span className="px-2 py-1 bg-gray-100 text-gray-700 text-xs rounded">
            LinkedIn
          </span>
        )}
      </div>

      {developer.lastAnalysis && (
        <p className="text-xs text-gray-500 mb-4">
          Last analyzed: {new Date(developer.lastAnalysis).toLocaleDateString()}
        </p>
      )}

      <div className={`text-sm mb-4 ${getStatusColor(developer.analysisStatus)}`}>
        Status: {developer.analysisStatus}
      </div>

      {/* Buildings moved to a separate component rendered outside the profile card */}

      {/* City Data */}
      {developer.cityLevel && (
        <div className="mb-4 pb-4 border-b border-gray-200">
          <p className="text-xs text-gray-600 mb-2 font-semibold">City Stats</p>
          <div className="grid grid-cols-3 gap-2">
            <div className="bg-blue-50 p-2 rounded text-center">
              <p className="text-xs text-gray-600">Level</p>
              <p className="text-sm font-bold text-blue-600">{developer.cityLevel}</p>
            </div>
            <div className="bg-purple-50 p-2 rounded text-center">
              <p className="text-xs text-gray-600">Prosperity</p>
              <p className="text-sm font-bold text-purple-600">{developer.prosperity || 0}</p>
            </div>
            <div className="bg-green-50 p-2 rounded text-center">
              <p className="text-xs text-gray-600">Population</p>
              <p className="text-sm font-bold text-green-600">{developer.population || 0}</p>
            </div>
          </div>
        </div>
      )}

      <div className="flex gap-2">
        <button
          onClick={onAnalyze}
          disabled={developer.analysisStatus === 'analyzing'}
          className="flex-1 px-3 py-2 bg-blue-600 hover:bg-blue-700 disabled:bg-gray-400 text-white text-sm font-medium rounded transition"
        >
          {developer.analysisStatus === 'analyzing' ? 'Analyzing...' : 'Analyze'}
        </button>
        <button
          onClick={() => setShowEditModal(true)}
          title="Edit platforms"
          className="px-3 py-2 bg-gray-200 hover:bg-gray-300 text-gray-700 text-sm font-medium rounded transition"
        >
          ✏️
        </button>
        <button
          onClick={onViewReport}
          className="flex-1 px-3 py-2 bg-gray-200 hover:bg-gray-300 text-gray-800 text-sm font-medium rounded transition"
        >
          View Report
        </button>
        <button
          onClick={onDelete}
          className="px-3 py-2 bg-red-100 hover:bg-red-200 text-red-700 text-sm font-medium rounded transition"
        >
          Delete
        </button>
      </div>

      {showEditModal && (
        <EditProfileModal
          developer={developer}
          onClose={() => setShowEditModal(false)}
          onSuccess={() => {
            setShowEditModal(false);
            if (onEditSuccess) onEditSuccess();
          }}
        />
      )}
    </div>
  );
}
