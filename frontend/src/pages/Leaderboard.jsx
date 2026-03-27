import React, { useEffect, useState } from 'react';
import { useNavigate } from 'react-router-dom';
import { api } from '../lib/api';
import LoadingSpinner from '../components/LoadingSpinner';

const Leaderboard = () => {
  const navigate = useNavigate();
  const [leaderboard, setLeaderboard] = useState([]);
  const [stats, setStats] = useState(null);
  const [loading, setLoading] = useState(true);
  const [period, setPeriod] = useState('all');

  useEffect(() => {
    fetchLeaderboard();
    fetchStats();
  }, [period]);

  const fetchLeaderboard = async () => {
    try {
      setLoading(true);
      const response = await api.get('/city/leaderboard', {
        params: { period, limit: 100 }
      });
      setLeaderboard(response.data);
    } catch (error) {
      console.error('Failed to fetch leaderboard:', error);
    } finally {
      setLoading(false);
    }
  };

  const fetchStats = async () => {
    try {
      const response = await api.get('/city/stats');
      setStats(response.data);
    } catch (error) {
      console.error('Failed to fetch stats:', error);
    }
  };

  const getMedalEmoji = (rank) => {
    if (rank === 1) return '🥇';
    if (rank === 2) return '🥈';
    if (rank === 3) return '🥉';
    return `#${rank}`;
  };

  const getLevelBadgeColor = (level) => {
    if (level >= 20) return 'bg-yellow-500 text-white';
    if (level >= 10) return 'bg-purple-500 text-white';
    if (level >= 5) return 'bg-blue-500 text-white';
    return 'bg-green-500 text-white';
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

  return (
    <div className="min-h-screen bg-gradient-to-br from-slate-900 to-slate-800 text-white">
      <div className="max-w-6xl mx-auto px-4 py-8">
        {/* Header */}
        <div className="mb-8">
          <h1 className="text-5xl font-bold mb-2">🏆 Developer Leaderboard</h1>
          <p className="text-slate-300 text-lg">
            Top developers ranked by DevScore
          </p>
        </div>

        {/* Stats Cards */}
        {stats && (
          <div className="grid grid-cols-1 md:grid-cols-4 gap-4 mb-8">
            <div className="bg-slate-800 rounded-lg p-6 border border-slate-700">
              <p className="text-slate-400 text-sm mb-2">Total Cities</p>
              <p className="text-3xl font-bold text-blue-400">{stats.totalCities}</p>
            </div>
            <div className="bg-slate-800 rounded-lg p-6 border border-slate-700">
              <p className="text-slate-400 text-sm mb-2">Avg DevScore</p>
              <p className="text-3xl font-bold text-purple-400">
                {Math.round(stats.averageDevScore)}
              </p>
            </div>
            <div className="bg-slate-800 rounded-lg p-6 border border-slate-700">
              <p className="text-slate-400 text-sm mb-2">Avg Level</p>
              <p className="text-3xl font-bold text-green-400">
                {stats.averageLevel.toFixed(1)}
              </p>
            </div>
            <div className="bg-slate-800 rounded-lg p-6 border border-slate-700">
              <p className="text-slate-400 text-sm mb-2">Top City Type</p>
              <p className="text-3xl font-bold text-yellow-400">
                {stats.cityTypeCounts && 
                  Object.entries(stats.cityTypeCounts).sort((a, b) => b[1] - a[1])[0]?.[0]}
              </p>
            </div>
          </div>
        )}

        {/* Period Filter */}
        <div className="bg-slate-800 rounded-lg p-6 mb-8 border border-slate-700">
          <div className="flex items-center gap-4">
            <span className="text-slate-400">Filter by period:</span>
            <div className="flex gap-2">
              {['all', 'month', 'week'].map((p) => (
                <button
                  key={p}
                  onClick={() => setPeriod(p)}
                  className={`px-4 py-2 rounded font-semibold transition ${
                    period === p
                      ? 'bg-blue-600 text-white'
                      : 'bg-slate-700 text-slate-400 hover:bg-slate-600'
                  }`}
                >
                  {p === 'all' ? 'All Time' : p === 'month' ? 'This Month' : 'This Week'}
                </button>
              ))}
            </div>
          </div>
        </div>

        {/* Leaderboard Table */}
        {loading ? (
          <LoadingSpinner />
        ) : (
          <div className="bg-slate-800 rounded-lg overflow-hidden border border-slate-700">
            <div className="overflow-x-auto">
              <table className="w-full">
                <thead className="bg-slate-900 border-b border-slate-700">
                  <tr>
                    <th className="px-6 py-4 text-left text-sm font-semibold">Rank</th>
                    <th className="px-6 py-4 text-left text-sm font-semibold">City</th>
                    <th className="px-6 py-4 text-left text-sm font-semibold">Developer</th>
                    <th className="px-6 py-4 text-left text-sm font-semibold">Type</th>
                    <th className="px-6 py-4 text-center text-sm font-semibold">Level</th>
                    <th className="px-6 py-4 text-center text-sm font-semibold">DevScore</th>
                    <th className="px-6 py-4 text-center text-sm font-semibold">Prosperity</th>
                    <th className="px-6 py-4 text-center text-sm font-semibold">Action</th>
                  </tr>
                </thead>
                <tbody>
                  {leaderboard.map((city, index) => (
                    <tr
                      key={city._id}
                      className="border-b border-slate-700 hover:bg-slate-700 transition"
                    >
                      <td className="px-6 py-4 text-lg font-bold">
                        <span className="text-yellow-400">{getMedalEmoji(city.rank)}</span>
                      </td>
                      <td className="px-6 py-4 font-semibold">{city.cityName}</td>
                      <td className="px-6 py-4 text-slate-400">@{city.userId?.username}</td>
                      <td className="px-6 py-4">
                        <span className="text-2xl">{getCityTypeIcon(city.cityType)}</span>
                        <span className="ml-2 text-sm">{city.cityType}</span>
                      </td>
                      <td className="px-6 py-4 text-center">
                        <span className={`px-3 py-1 rounded-full text-sm font-semibold ${getLevelBadgeColor(city.level)}`}>
                          Lvl {city.level}
                        </span>
                      </td>
                      <td className="px-6 py-4 text-center font-bold text-yellow-400">
                        {city.devScore}
                      </td>
                      <td className="px-6 py-4 text-center">
                        <div className="flex items-center justify-center gap-2">
                          <div className="w-24 bg-slate-700 rounded-full h-2">
                            <div
                              className="bg-gradient-to-r from-green-500 to-blue-500 h-2 rounded-full"
                              style={{ width: `${city.prosperity}%` }}
                            />
                          </div>
                          <span className="text-sm font-semibold">{city.prosperity}%</span>
                        </div>
                      </td>
                      <td className="px-6 py-4 text-center">
                        <button
                          onClick={() => navigate(`/city/${city.userId?.username}`)}
                          className="bg-blue-600 hover:bg-blue-700 px-3 py-1 rounded text-sm font-semibold transition"
                        >
                          View
                        </button>
                      </td>
                    </tr>
                  ))}
                </tbody>
              </table>
            </div>

            {leaderboard.length === 0 && (
              <div className="text-center py-12 text-slate-400">
                <p className="text-lg">No cities found for this period</p>
              </div>
            )}
          </div>
        )}
      </div>
    </div>
  );
};

export default Leaderboard;
