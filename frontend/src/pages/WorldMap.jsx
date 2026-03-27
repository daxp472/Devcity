import React, { useEffect, useState } from 'react';
import { useNavigate } from 'react-router-dom';
import { api } from '../lib/api';
import LoadingSpinner from '../components/LoadingSpinner';
import City3DViewer from '../components/City3DViewer';
import '../styles/worldmap.css';

const WorldMap = () => {
  const navigate = useNavigate();
  const [developers, setDevelopers] = useState([]);
  const [filteredDevelopers, setFilteredDevelopers] = useState([]);
  const [selectedDeveloper, setSelectedDeveloper] = useState(null);
  const [loading, setLoading] = useState(true);
  const [searchQuery, setSearchQuery] = useState('');
  const [sortBy, setSortBy] = useState('devScore');
  const [page, setPage] = useState(1);
  const [pagination, setPagination] = useState({});
  const [globalStats, setGlobalStats] = useState(null);
  const [view, setView] = useState('grid'); // 'grid' or '3d'

  // Fetch all developers for world view
  const fetchDevelopers = async (searchVal = '', sortVal = 'devScore', pageVal = 1) => {
    try {
      setLoading(true);
      const response = await api.getAllDevelopersForWorld(pageVal, 20, sortVal, searchVal);
      
      if (response.success) {
        setDevelopers(response.data);
        setPagination(response.pagination);
        setFilteredDevelopers(response.data);
      }
    } catch (error) {
      console.error('Error fetching developers:', error);
    } finally {
      setLoading(false);
    }
  };

  // Fetch global statistics
  const fetchGlobalStats = async () => {
    try {
      const response = await api.getGlobalStats();
      if (response.success) {
        setGlobalStats(response.stats);
      }
    } catch (error) {
      console.error('Error fetching global stats:', error);
    }
  };

  // Initial load
  useEffect(() => {
    fetchDevelopers(searchQuery, sortBy, page);
    fetchGlobalStats();
  }, [page, sortBy]);

  // Handle search
  const handleSearchChange = (e) => {
    const query = e.target.value;
    setSearchQuery(query);
    setPage(1);
    
    if (query.trim().length > 0) {
      fetchDevelopers(query, sortBy, 1);
    } else {
      fetchDevelopers('', sortBy, 1);
    }
  };

  // Handle sort change
  const handleSortChange = (e) => {
    const newSort = e.target.value;
    setSortBy(newSort);
    setPage(1);
  };

  // Color utilities
  const getCityTypeColor = (cityLevel) => {
    const colors = {
      'Village': 'bg-green-900 text-green-200',
      'Town': 'bg-blue-900 text-blue-200',
      'City': 'bg-purple-900 text-purple-200',
      'Tech Metropolis': 'bg-pink-900 text-pink-200'
    };
    return colors[cityLevel] || 'bg-slate-700 text-slate-200';
  };

  const getDevScoreColor = (score) => {
    if (score >= 1000) return 'text-red-400';
    if (score >= 500) return 'text-purple-400';
    if (score >= 200) return 'text-blue-400';
    if (score >= 100) return 'text-green-400';
    return 'text-slate-400';
  };

  const getLevelColor = (level) => {
    const colors = {
      'Novice': 'text-gray-400',
      'Beginner': 'text-green-400',
      'Intermediate': 'text-blue-400',
      'Advanced': 'text-purple-400',
      'Expert': 'text-yellow-400',
      'Master': 'text-orange-400',
      'Legendary': 'text-pink-400',
      'Mythical': 'text-red-400'
    };
    return colors[level] || 'text-slate-400';
  };

  // Get building count
  const getBuildingCount = (buildings) => {
    return Object.values(buildings || {}).filter(b => b.unlocked).length || 0;
  };

  // Get top developers
  const getTopDevelopers = (count = 5) => {
    return [...developers].sort((a, b) => b.devScore - a.devScore).slice(0, count);
  };

  return (
    <div className="min-h-screen bg-gradient-to-br from-slate-900 to-slate-800 text-white">
      <div className="max-w-7xl mx-auto px-4 py-8">
        {/* Header */}
        <div className="mb-8">
          <h1 className="text-5xl font-bold mb-2">🌍 Developer City World</h1>
          <p className="text-slate-300 text-lg">
            Explore the digital cities of {pagination.total || 0} developers around the world
          </p>
        </div>

        {/* Global Statistics */}
        {globalStats && (
          <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-4 gap-4 mb-8">
            <div className="bg-slate-800 rounded-lg p-4 border border-slate-700">
              <p className="text-slate-400 text-sm">Total Developers</p>
              <p className="text-3xl font-bold text-blue-400">{globalStats.totalDevelopers}</p>
            </div>
            <div className="bg-slate-800 rounded-lg p-4 border border-slate-700">
              <p className="text-slate-400 text-sm">Avg DevScore</p>
              <p className="text-3xl font-bold text-green-400">{Math.round(globalStats.averageDevScore)}</p>
            </div>
            <div className="bg-slate-800 rounded-lg p-4 border border-slate-700">
              <p className="text-slate-400 text-sm">Tech Metropolis</p>
              <p className="text-3xl font-bold text-purple-400">{globalStats.cityDistribution['Tech Metropolis'] || 0}</p>
            </div>
            <div className="bg-slate-800 rounded-lg p-4 border border-slate-700">
              <p className="text-slate-400 text-sm">Legendary Devs</p>
              <p className="text-3xl font-bold text-yellow-400">{globalStats.levelDistribution['Legendary'] || 0}</p>
            </div>
          </div>
        )}

        {/* View Toggle and Controls */}
        <div className="bg-slate-800 rounded-lg p-6 mb-8 border border-slate-700">
          <div className="flex flex-wrap gap-4 items-end justify-between">
            <div className="flex-1 min-w-64">
              <label className="block text-sm font-medium mb-2">🔍 Search by Username</label>
              <input
                type="text"
                value={searchQuery}
                onChange={handleSearchChange}
                placeholder="Enter username to find developers..."
                className="w-full bg-slate-700 border border-slate-600 rounded px-4 py-2 text-white placeholder-slate-400 focus:outline-none focus:border-blue-500 transition"
              />
            </div>
            <div>
              <label className="block text-sm font-medium mb-2">📊 Sort By</label>
              <select
                value={sortBy}
                onChange={handleSortChange}
                className="bg-slate-700 border border-slate-600 rounded px-4 py-2 text-white focus:outline-none focus:border-blue-500"
              >
                <option value="devScore">DevScore (Highest)</option>
                <option value="level">Level (Highest)</option>
                <option value="recent">Recently Updated</option>
              </select>
            </div>
            <div>
              <label className="block text-sm font-medium mb-2">👁️ View</label>
              <select
                value={view}
                onChange={(e) => setView(e.target.value)}
                className="bg-slate-700 border border-slate-600 rounded px-4 py-2 text-white focus:outline-none focus:border-blue-500"
              >
                <option value="grid">Grid View</option>
                <option value="3d">3D Map</option>
              </select>
            </div>
          </div>
        </div>

        {/* Top Developers Leaderboard */}
        {!loading && getTopDevelopers(5).length > 0 && (
          <div className="bg-slate-800 rounded-lg p-6 mb-8 border border-yellow-600">
            <h2 className="text-2xl font-bold mb-4">🏆 Top 5 Developers</h2>
            <div className="space-y-3">
              {getTopDevelopers(5).map((dev, idx) => (
                <div
                  key={dev._id}
                  className="flex items-center justify-between bg-slate-700 p-3 rounded border border-slate-600 hover:border-yellow-500 cursor-pointer transition"
                  onClick={() => setSelectedDeveloper(dev)}
                >
                  <div className="flex items-center gap-4">
                    <div className="text-2xl font-bold text-yellow-400 w-8">#{idx + 1}</div>
                    <div>
                      <p className="font-bold">{dev.username}</p>
                      <p className="text-xs text-slate-400">{dev.developer_level} • {dev.cityLevel}</p>
                    </div>
                  </div>
                  <div className="text-right">
                    <p className={`text-lg font-bold ${getDevScoreColor(dev.devScore)}`}>{dev.devScore}</p>
                    <p className="text-xs text-slate-400">{getBuildingCount(dev.buildings)}/14 Buildings</p>
                  </div>
                </div>
              ))}
            </div>
          </div>
        )}

        {/* Selected Developer Detail View */}
        {selectedDeveloper && (
          <div className="bg-slate-800 rounded-lg p-6 mb-8 border border-blue-600 relative">
            <button
              onClick={() => setSelectedDeveloper(null)}
              className="absolute top-4 right-4 text-slate-400 hover:text-white text-2xl transition"
            >
              ✕
            </button>
            
            <div className="mb-6">
              <h2 className="text-3xl font-bold mb-2">{selectedDeveloper.username}'s City</h2>
              <p className={`text-lg font-semibold ${getLevelColor(selectedDeveloper.developer_level)}`}>
                {selectedDeveloper.developer_level}
              </p>
            </div>

            {/* 3D City Viewer if available */}
            {view === '3d' && (
              <div className="mb-6 bg-slate-900 rounded p-4 min-h-96">
                <City3DViewer city={selectedDeveloper} />
              </div>
            )}

            {/* Stats Grid */}
            <div className="grid grid-cols-2 md:grid-cols-4 gap-4 mb-6">
              <div className="bg-slate-700 p-4 rounded border border-slate-600">
                <p className="text-slate-400 text-sm">Dev Score</p>
                <p className={`text-2xl font-bold ${getDevScoreColor(selectedDeveloper.devScore)}`}>
                  {selectedDeveloper.devScore}
                </p>
              </div>
              <div className="bg-slate-700 p-4 rounded border border-slate-600">
                <p className="text-slate-400 text-sm">City Level</p>
                <p className="text-2xl font-bold text-blue-400">{selectedDeveloper.cityLevel}</p>
              </div>
              <div className="bg-slate-700 p-4 rounded border border-slate-600">
                <p className="text-slate-400 text-sm">Prosperity</p>
                <div className="mt-2">
                  <div className="w-full bg-slate-600 rounded h-3">
                    <div
                      className="bg-gradient-to-r from-green-500 to-blue-500 h-3 rounded"
                      style={{ width: `${selectedDeveloper.prosperity}%` }}
                    />
                  </div>
                  <p className="text-sm text-slate-300 mt-1">{selectedDeveloper.prosperity}%</p>
                </div>
              </div>
              <div className="bg-slate-700 p-4 rounded border border-slate-600">
                <p className="text-slate-400 text-sm">Population</p>
                <p className="text-2xl font-bold text-green-400">{Math.round(selectedDeveloper.population / 1000)}K</p>
              </div>
            </div>

            {/* Buildings Showcase */}
            <div className="mb-6">
              <h3 className="text-lg font-bold mb-4">🏢 Unlocked Buildings ({getBuildingCount(selectedDeveloper.buildings)}/14)</h3>
              <div className="grid grid-cols-2 md:grid-cols-4 lg:grid-cols-7 gap-3">
                {Object.entries(selectedDeveloper.buildings || {}).map(([key, building]) => (
                  <div
                    key={key}
                    className={`p-3 rounded border text-center transition ${
                      building.unlocked
                        ? 'bg-slate-700 border-yellow-500 hover:border-yellow-300'
                        : 'bg-slate-800 border-slate-600 opacity-50'
                    }`}
                  >
                    <p className="text-2xl mb-1">{building.icon}</p>
                    <p className="text-xs font-bold text-slate-300">{building.name}</p>
                    <p className="text-sm font-bold mt-1">
                      {building.unlocked ? `Lv. ${building.level}` : 'Locked'}
                    </p>
                  </div>
                ))}
              </div>
            </div>

            {/* Metrics Breakdown */}
            {selectedDeveloper.metrics && (
              <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
                {/* GitHub */}
                {selectedDeveloper.metrics.github && (
                  <div className="bg-slate-700 p-4 rounded border border-slate-600">
                    <p className="text-lg font-bold mb-3">🐙 GitHub</p>
                    <div className="space-y-2 text-sm">
                      <div className="flex justify-between">
                        <span className="text-slate-400">Repos:</span>
                        <span className="font-bold">{selectedDeveloper.metrics.github.repos}</span>
                      </div>
                      <div className="flex justify-between">
                        <span className="text-slate-400">Followers:</span>
                        <span className="font-bold">{selectedDeveloper.metrics.github.followers}</span>
                      </div>
                      <div className="flex justify-between">
                        <span className="text-slate-400">Stars:</span>
                        <span className="font-bold">{selectedDeveloper.metrics.github.stars}</span>
                      </div>
                      <div className="flex justify-between">
                        <span className="text-slate-400">Contributions:</span>
                        <span className="font-bold">{selectedDeveloper.metrics.github.contributions}</span>
                      </div>
                    </div>
                  </div>
                )}

                {/* LeetCode */}
                {selectedDeveloper.metrics.leetcode && (
                  <div className="bg-slate-700 p-4 rounded border border-slate-600">
                    <p className="text-lg font-bold mb-3">🎯 LeetCode</p>
                    <div className="space-y-2 text-sm">
                      <div className="flex justify-between">
                        <span className="text-slate-400">Solved:</span>
                        <span className="font-bold">{selectedDeveloper.metrics.leetcode.solved}</span>
                      </div>
                      <div className="flex justify-between">
                        <span className="text-slate-400">Easy:</span>
                        <span className="font-bold text-green-400">{selectedDeveloper.metrics.leetcode.easySolved}</span>
                      </div>
                      <div className="flex justify-between">
                        <span className="text-slate-400">Medium:</span>
                        <span className="font-bold text-yellow-400">{selectedDeveloper.metrics.leetcode.mediumSolved}</span>
                      </div>
                      <div className="flex justify-between">
                        <span className="text-slate-400">Hard:</span>
                        <span className="font-bold text-red-400">{selectedDeveloper.metrics.leetcode.hardSolved}</span>
                      </div>
                    </div>
                  </div>
                )}

                {/* HackerRank */}
                {selectedDeveloper.metrics.hackerrank && (
                  <div className="bg-slate-700 p-4 rounded border border-slate-600">
                    <p className="text-lg font-bold mb-3">🏆 HackerRank</p>
                    <div className="space-y-2 text-sm">
                      <div className="flex justify-between">
                        <span className="text-slate-400">Solved:</span>
                        <span className="font-bold">{selectedDeveloper.metrics.hackerrank.solved}</span>
                      </div>
                      <div className="flex justify-between">
                        <span className="text-slate-400">Score:</span>
                        <span className="font-bold">{selectedDeveloper.metrics.hackerrank.score}</span>
                      </div>
                      <div className="flex justify-between">
                        <span className="text-slate-400">Certifications:</span>
                        <span className="font-bold">{selectedDeveloper.metrics.hackerrank.certifications}</span>
                      </div>
                    </div>
                  </div>
                )}

                {/* StackOverflow */}
                {selectedDeveloper.metrics.stackoverflow && (
                  <div className="bg-slate-700 p-4 rounded border border-slate-600">
                    <p className="text-lg font-bold mb-3">💬 StackOverflow</p>
                    <div className="space-y-2 text-sm">
                      <div className="flex justify-between">
                        <span className="text-slate-400">Reputation:</span>
                        <span className="font-bold">{selectedDeveloper.metrics.stackoverflow.reputation}</span>
                      </div>
                      <div className="flex justify-between">
                        <span className="text-slate-400">Gold Badges:</span>
                        <span className="font-bold text-yellow-400">{selectedDeveloper.metrics.stackoverflow.gold_badges}</span>
                      </div>
                      <div className="flex justify-between">
                        <span className="text-slate-400">Answers:</span>
                        <span className="font-bold">{selectedDeveloper.metrics.stackoverflow.answer_count}</span>
                      </div>
                    </div>
                  </div>
                )}
              </div>
            )}

            {/* Action Buttons */}
            <div className="flex gap-4 mt-6">
              <button
                onClick={() => navigate(`/report/${selectedDeveloper._id}`)}
                className="flex-1 bg-blue-600 hover:bg-blue-700 px-4 py-2 rounded font-semibold transition"
              >
                View Full Report
              </button>
              <button
                onClick={() => setSelectedDeveloper(null)}
                className="flex-1 bg-slate-700 hover:bg-slate-600 px-4 py-2 rounded font-semibold transition"
              >
                Close
              </button>
            </div>
          </div>
        )}

        {/* Developers Grid */}
        {loading ? (
          <LoadingSpinner />
        ) : (
          <>
            {filteredDevelopers.length === 0 ? (
              <div className="text-center py-12">
                <p className="text-2xl text-slate-400">No developers found</p>
                <p className="text-slate-500 mt-2">Try adjusting your search or filters</p>
              </div>
            ) : (
              <>
                <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-6 mb-8">
                  {filteredDevelopers.map((dev) => (
                    <div
                      key={dev._id}
                      onClick={() => setSelectedDeveloper(dev)}
                      className="bg-slate-800 rounded-lg p-6 border border-slate-700 hover:border-blue-500 cursor-pointer transition transform hover:scale-105 hover:shadow-lg hover:shadow-blue-500/20"
                    >
                      {/* Header */}
                      <div className="flex items-start justify-between mb-4">
                        <div>
                          <h3 className="text-xl font-bold">{dev.username}</h3>
                          <p className="text-sm text-slate-400">GitHub: {dev.github_username || 'N/A'}</p>
                        </div>
                        <span className={`px-3 py-1 rounded-full text-xs font-semibold ${getCityTypeColor(dev.cityLevel)}`}>
                          {dev.cityLevel}
                        </span>
                      </div>

                      {/* Level and Level Color */}
                      <div className="mb-4">
                        <p className={`text-sm font-bold ${getLevelColor(dev.developer_level)}`}>
                          {dev.developer_level}
                        </p>
                      </div>

                      {/* Metrics Grid */}
                      <div className="grid grid-cols-2 gap-3 mb-4">
                        <div className="bg-slate-700 p-3 rounded">
                          <p className="text-slate-400 text-xs">DevScore</p>
                          <p className={`text-lg font-bold ${getDevScoreColor(dev.devScore)}`}>
                            {dev.devScore}
                          </p>
                        </div>
                        <div className="bg-slate-700 p-3 rounded">
                          <p className="text-slate-400 text-xs">Buildings</p>
                          <p className="text-lg font-bold text-green-400">
                            {getBuildingCount(dev.buildings)}/14
                          </p>
                        </div>
                      </div>

                      {/* Prosperity Bar */}
                      <div className="mb-4">
                        <p className="text-slate-400 text-xs mb-2">Prosperity</p>
                        <div className="w-full bg-slate-700 rounded h-2 overflow-hidden">
                          <div
                            className="bg-gradient-to-r from-green-500 to-blue-500 h-2 transition-all"
                            style={{ width: `${dev.prosperity}%` }}
                          />
                        </div>
                      </div>

                      {/* Building Icons */}
                      {getBuildingCount(dev.buildings) > 0 && (
                        <div className="mb-4">
                          <p className="text-slate-400 text-xs mb-2">Buildings</p>
                          <div className="flex flex-wrap gap-2">
                            {Object.entries(dev.buildings || {})
                              .filter(([, b]) => b.unlocked)
                              .slice(0, 6)
                              .map(([key, building]) => (
                                <span key={key} className="text-lg" title={building.name}>
                                  {building.icon}
                                </span>
                              ))}
                            {getBuildingCount(dev.buildings) > 6 && (
                              <span className="text-xs text-slate-400 self-center">
                                +{getBuildingCount(dev.buildings) - 6}
                              </span>
                            )}
                          </div>
                        </div>
                      )}

                      {/* Action Button */}
                      <button
                        onClick={(e) => {
                          e.stopPropagation();
                          navigate(`/report/${dev._id}`);
                        }}
                        className="w-full bg-blue-600 hover:bg-blue-700 px-3 py-2 rounded font-semibold transition text-sm"
                      >
                        View Profile
                      </button>
                    </div>
                  ))}
                </div>

                {/* Pagination */}
                {pagination.pages > 1 && (
                  <div className="flex justify-center items-center gap-4 mb-8">
                    <button
                      onClick={() => setPage(Math.max(1, page - 1))}
                      disabled={page === 1}
                      className="bg-slate-700 hover:bg-slate-600 disabled:opacity-50 disabled:cursor-not-allowed px-4 py-2 rounded transition"
                    >
                      ← Previous
                    </button>
                    <span className="text-slate-400">
                      Page {page} of {pagination.pages}
                    </span>
                    <button
                      onClick={() => setPage(Math.min(pagination.pages, page + 1))}
                      disabled={page === pagination.pages}
                      className="bg-slate-700 hover:bg-slate-600 disabled:opacity-50 disabled:cursor-not-allowed px-4 py-2 rounded transition"
                    >
                      Next →
                    </button>
                  </div>
                )}
              </>
            )}
          </>
        )}
      </div>
    </div>
  );
};

export default WorldMap;
