import React, { useEffect, useState } from 'react';
import { useParams, useNavigate } from 'react-router-dom';
import { api } from '../lib/api';
import LoadingSpinner from '../components/LoadingSpinner';
import City3DViewer from '../components/City3DViewer';

const CityView = () => {
  const { username } = useParams();
  const navigate = useNavigate();
  const [city, setCity] = useState(null);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState(null);

  useEffect(() => {
    fetchCity();
  }, [username]);

  const fetchCity = async () => {
    try {
      setLoading(true);
      const response = await api.get(`/city/username/${username}`);
      // API may return an array of matching users with their latest successful developer profiles
      const payload = response.data;
      if (Array.isArray(payload)) {
        // pick the first (most relevant) result
        setCity(payload[0] || null);
      } else {
        setCity(payload || null);
      }
    } catch (err) {
      setError(err.response?.data?.error || 'Failed to load city');
      console.error('Failed to fetch city:', err);
    } finally {
      setLoading(false);
    }
  };

  const getCityTypeColor = (cityType) => {
    switch (cityType) {
      case 'Village':
        return 'from-green-500 to-green-600';
      case 'Town':
        return 'from-blue-500 to-blue-600';
      case 'City':
        return 'from-purple-500 to-purple-600';
      case 'Tech Metropolis':
        return 'from-yellow-500 to-yellow-600';
      default:
        return 'from-gray-500 to-gray-600';
    }
  };

  const getCityTypeIcon = (cityType) => {
    switch (cityType) {
      case 'Village':
        return '🏘️';
      case 'Town':
        return '🏙️';
      case 'City':
        return '🌆';
      case 'Tech Metropolis':
        return '🌃';
      default:
        return '🏘️';
    }
  };

  const achievementDetails = {
    'Code Factory': { icon: '🏭', description: 'High repository output' },
    'Algorithm Arena': { icon: '⚡', description: 'Algorithm problem solving' },
    'Open Source Lab': { icon: '🔬', description: 'Open source contributions' },
    'Media Tower': { icon: '📢', description: 'Strong social presence' },
    'Cloud Architect': { icon: '☁️', description: 'Cloud infrastructure expert' },
    'AI Pioneer': { icon: '🤖', description: 'AI/ML expertise' },
    'Data Scientist': { icon: '📊', description: 'Data analysis skills' },
    'DevOps Master': { icon: '⚙️', description: 'DevOps proficiency' }
  };

  if (loading) return <LoadingSpinner />;

  if (error) {
    return (
      <div className="min-h-screen bg-gradient-to-br from-slate-900 to-slate-800 text-white flex items-center justify-center">
        <div className="text-center">
          <h1 className="text-4xl font-bold mb-4">City Not Found</h1>
          <p className="text-slate-300 mb-6">{error}</p>
          <button
            onClick={() => navigate('/world')}
            className="bg-blue-600 hover:bg-blue-700 px-6 py-3 rounded font-semibold transition"
          >
            Back to World Map
          </button>
        </div>
      </div>
    );
  }

  // derive numeric level for older developer objects that may store cityLevel as string
  const numericLevel = (() => {
    if (!city) return 0;
    if (typeof city.level === 'number') return city.level;
    const map = {
      'Village': 1,
      'Town': 6,
      'City': 11,
      'Tech Metropolis': 21
    };
    if (typeof city.level === 'string') {
      const parsed = parseInt(city.level, 10);
      if (!isNaN(parsed)) return parsed;
      return map[city.level] || map[city.cityType] || 1;
    }
    return map[city.cityType] || 1;
  })();

  return (
    <div className="min-h-screen bg-gradient-to-br from-slate-900 to-slate-800 text-white">
      {/* Header */}
      <div className={`bg-gradient-to-r ${getCityTypeColor(city.cityType)} text-white py-12`}>
        <div className="max-w-6xl mx-auto px-4">
          <div className="flex items-center justify-between">
            <div>
              <div className="flex items-center gap-3 mb-2">
                <span className="text-4xl">{getCityTypeIcon(city.cityType)}</span>
                <h1 className="text-5xl font-bold">{city.cityName}</h1>
              </div>
              <p className="text-lg opacity-90">
                Developed by <span className="font-semibold">@{city.userId?.username}</span>
              </p>
              <p className="text-sm opacity-75 mt-2">
                Created on {new Date(city.createdAt).toLocaleDateString()}
              </p>
            </div>
            <button
              onClick={() => navigate('/world')}
              className="bg-white text-slate-900 hover:bg-slate-100 px-6 py-3 rounded font-semibold transition"
            >
              ← Back
            </button>
          </div>
        </div>
      </div>

      <div className="max-w-6xl mx-auto px-4 py-12">
        {/* 3D City Visualization */}
        <div className="mb-12">
          <h2 className="text-3xl font-bold mb-4">🏗️ City Visualization</h2>
          <City3DViewer city={city} />
        </div>

        {/* Key Metrics */}
        <div className="grid grid-cols-1 md:grid-cols-4 gap-6 mb-12">
          <div className="bg-slate-800 rounded-lg p-6 border border-slate-700">
            <p className="text-slate-400 text-sm mb-2">City Type</p>
            <p className="text-2xl font-bold mb-1">{city.cityType}</p>
            <p className="text-xs text-slate-500">Tier {city.level}</p>
          </div>

            <div className="bg-slate-800 rounded-lg p-6 border border-slate-700">
            <p className="text-slate-400 text-sm mb-2">Level</p>
            <p className="text-4xl font-bold text-blue-400">{numericLevel}</p>
            <p className="text-xs text-slate-500 mt-1">Progress to next level</p>
          </div>

          <div className="bg-slate-800 rounded-lg p-6 border border-slate-700">
            <p className="text-slate-400 text-sm mb-2">DevScore</p>
            <p className="text-4xl font-bold text-yellow-400">{city.devScore}</p>
            <p className="text-xs text-slate-500 mt-1">Total development score</p>
          </div>

          <div className="bg-slate-800 rounded-lg p-6 border border-slate-700">
            <p className="text-slate-400 text-sm mb-2">Prosperity</p>
            <div className="mb-2">
              <div className="w-full bg-slate-700 rounded-full h-3">
                <div
                  className="bg-gradient-to-r from-green-500 to-blue-500 h-3 rounded-full transition-all"
                  style={{ width: `${city.prosperity}%` }}
                />
              </div>
            </div>
            <p className="text-2xl font-bold">{city.prosperity}%</p>
          </div>
        </div>

        {/* Buildings & Achievements */}
        {city.achievements && city.achievements.length > 0 && (
          <div className="mb-12">
            <h2 className="text-3xl font-bold mb-6">🏆 Buildings & Achievements</h2>
            <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-4 gap-4">
              {city.achievements.map((achievement, idx) => (
                <div
                  key={idx}
                  className="bg-slate-800 rounded-lg p-6 border-2 border-slate-700 hover:border-yellow-500 transition"
                >
                  <div className="text-4xl mb-3">
                    {achievementDetails[achievement.name]?.icon || '🏢'}
                  </div>
                  <h3 className="text-lg font-bold mb-2">{achievement.name}</h3>
                  <p className="text-sm text-slate-400 mb-2">
                    {achievementDetails[achievement.name]?.description}
                  </p>
                  <p className="text-xs text-slate-500">
                    Required Level: {achievement.requiredLevel}
                  </p>
                  {achievement.unlockedAt && (
                    <p className="text-xs text-green-400 mt-2">
                      ✓ Unlocked {new Date(achievement.unlockedAt).toLocaleDateString()}
                    </p>
                  )}
                </div>
              ))}
            </div>
          </div>
        )}

        {/* City Information */}
        <div className="bg-slate-800 rounded-lg p-8 border border-slate-700">
          <h2 className="text-2xl font-bold mb-6">📊 City Information</h2>
          <div className="grid grid-cols-1 md:grid-cols-2 gap-8">
            <div>
              <h3 className="text-lg font-semibold mb-4 text-blue-400">Population</h3>
              <p className="text-3xl font-bold">{city.population?.toLocaleString() || 0}</p>
              <p className="text-sm text-slate-400 mt-2">
                Based on follower counts across platforms
              </p>
            </div>
            <div>
              <h3 className="text-lg font-semibold mb-4 text-blue-400">Statistics</h3>
              <ul className="space-y-2 text-slate-300">
                <li>• <span className="font-semibold">Achievements:</span> {city.achievements?.length || 0}</li>
                <li>• <span className="font-semibold">Last Updated:</span> {new Date(city.updatedAt).toLocaleDateString()}</li>
                <li>• <span className="font-semibold">Member Since:</span> {new Date(city.createdAt).toLocaleDateString()}</li>
              </ul>
            </div>
          </div>
        </div>

        {/* Next Level Info */}
        {numericLevel < 20 && (
          <div className="mt-12 bg-gradient-to-r from-slate-800 to-slate-700 rounded-lg p-8 border border-slate-600">
            <h2 className="text-2xl font-bold mb-4">🎯 Next Level Goal</h2>
            <div className="flex items-center justify-between">
              <div>
                <p className="text-slate-400 mb-2">Current Level: {city.level}</p>
                <p className="text-3xl font-bold text-blue-400">
                  {numericLevel < 5 ? 'Village' : numericLevel < 10 ? 'Town' : numericLevel < 20 ? 'City' : 'Tech Metropolis'}
                </p>
                <p className="text-slate-400 mt-2">
                  Work towards building more and increasing your DevScore to advance!
                </p>
              </div>
              <div className="text-right">
                <p className="text-sm text-slate-400 mb-2">Next milestone at level {Math.ceil((city.level + 1) / 5) * 5}</p>
                <div className="w-32 bg-slate-700 rounded-full h-4">
                  <div
                    className="bg-gradient-to-r from-yellow-500 to-orange-500 h-4 rounded-full"
                    style={{ width: `${((city.level % 5) / 5) * 100}%` }}
                  />
                </div>
              </div>
            </div>
          </div>
        )}

        {numericLevel >= 20 && (
          <div className="mt-12 bg-gradient-to-r from-yellow-700 to-orange-700 rounded-lg p-8 border-2 border-yellow-500">
            <h2 className="text-3xl font-bold mb-4">👑 Max Level Achieved!</h2>
            <p className="text-lg text-yellow-100">
              You've reached the pinnacle of developer excellence with a Tech Metropolis!
            </p>
          </div>
        )}
      </div>
    </div>
  );
};

export default CityView;
