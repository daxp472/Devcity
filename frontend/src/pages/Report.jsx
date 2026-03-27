import React, { useState, useEffect } from 'react';
import { useParams, useNavigate } from 'react-router-dom';
import api from '../lib/api';
import LoadingSpinner from '../components/LoadingSpinner';
import StatsCard from '../components/StatsCard';

export default function Report() {
  const [developer, setDeveloper] = useState(null);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState('');
  const { developerId } = useParams();
  const navigate = useNavigate();

  useEffect(() => {
    fetchDeveloperProfile();
  }, [developerId]);

  const fetchDeveloperProfile = async () => {
    setLoading(true);
    try {
      const response = await api.getPublicDeveloperProfile(developerId);
      if (response.success) {
        setDeveloper(response.developer);
      } else {
        setError('Developer profile not found');
      }
    } catch (err) {
      setError('Failed to load developer profile');
    } finally {
      setLoading(false);
    }
  };

  if (loading) return <LoadingSpinner />;

  if (error || !developer) {
    return (
      <div className="min-h-screen flex items-center justify-center">
        <div className="text-center">
          <p className="text-red-600 text-lg mb-4">{error}</p>
          <button
            onClick={() => navigate('/dashboard')}
            className="px-4 py-2 bg-blue-600 hover:bg-blue-700 text-white rounded-lg"
          >
            Back to Dashboard
          </button>
        </div>
      </div>
    );
  }

  const getDeveloperLevelColor = (level) => {
    switch (level) {
      case 'Beginner': return 'bg-green-100 text-green-800';
      case 'Intermediate': return 'bg-blue-100 text-blue-800';
      case 'Advanced': return 'bg-purple-100 text-purple-800';
      case 'Expert': return 'bg-yellow-100 text-yellow-800';
      default: return 'bg-gray-100 text-gray-800';
    }
  };

  const getDevScoreColor = (score) => {
    if (score >= 80) return 'text-green-600';
    if (score >= 60) return 'text-blue-600';
    if (score >= 40) return 'text-yellow-600';
    return 'text-red-600';
  };

  return (
    <div className="min-h-screen bg-gray-50">
      {/* Header */}
      <header className="bg-white border-b border-gray-200">
        <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
          <div className="flex justify-between items-center h-16">
            <h1 className="text-2xl font-bold text-gray-900">DevAnalyzer</h1>
            <button
              onClick={() => navigate('/dashboard')}
              className="px-4 py-2 bg-gray-200 hover:bg-gray-300 text-gray-800 rounded-lg transition"
            >
              Back to Dashboard
            </button>
          </div>
        </div>
      </header>

      {/* Main Content */}
      <main className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-8">
        {/* Profile Header */}
        <div className="bg-white rounded-lg shadow p-8 mb-8">
          <div className="flex justify-between items-start mb-6">
            <div>
              <h2 className="text-3xl font-bold text-gray-900 mb-2">Developer Profile</h2>
              <div className="flex gap-4 flex-wrap">
                {developer.github_username && (
                  <span className="px-3 py-1 bg-gray-200 text-gray-800 rounded-full text-sm">
                    GitHub: {developer.github_username}
                  </span>
                )}
                {developer.leetcode_username && (
                  <span className="px-3 py-1 bg-gray-200 text-gray-800 rounded-full text-sm">
                    LeetCode: {developer.leetcode_username}
                  </span>
                )}
                {developer.x_username && (
                  <span className="px-3 py-1 bg-gray-200 text-gray-800 rounded-full text-sm">
                    X: {developer.x_username}
                  </span>
                )}
                {developer.linkedin_username && (
                  <span className="px-3 py-1 bg-gray-200 text-gray-800 rounded-full text-sm">
                    LinkedIn: {developer.linkedin_username}
                  </span>
                )}
              </div>
            </div>
            <div className={`text-right ${getDeveloperLevelColor(developer.developer_level)} px-6 py-3 rounded-lg`}>
              <p className="text-sm font-medium">Level</p>
              <p className="text-2xl font-bold">{developer.developer_level}</p>
            </div>
          </div>
        </div>

        {/* Score Metrics */}
        <div className="grid grid-cols-1 md:grid-cols-3 gap-6 mb-8">
          <StatsCard
            title="DevScore"
            value={`${developer.devScore || 0}`}
            subtitle="Overall Score"
            className={getDevScoreColor(developer.devScore || 0)}
          />
          <StatsCard
            title="Quality Score"
            value={`${developer.quality_score || 0}%`}
            subtitle="Code Quality"
          />
          <StatsCard
            title="Last Analysis"
            value={developer.lastAnalysis ? new Date(developer.lastAnalysis).toLocaleDateString() : 'Never'}
            subtitle="Analysis Date"
          />
        </div>

        {/* Detailed Metrics */}
        {developer.metrics && (
          <>
            {/* GitHub Metrics */}
            {developer.metrics.github && (
              <div className="bg-white rounded-lg shadow p-6 mb-6">
                <h3 className="text-xl font-bold text-gray-900 mb-4">GitHub Stats</h3>
                <div className="grid grid-cols-2 md:grid-cols-5 gap-4">
                  <StatsCard
                    title="Repositories"
                    value={developer.metrics.github.repos || 0}
                    subtitle="Public repos"
                    isSmall
                  />
                  <StatsCard
                    title="Followers"
                    value={developer.metrics.github.followers || 0}
                    subtitle="GitHub followers"
                    isSmall
                  />
                  <StatsCard
                    title="Stars"
                    value={developer.metrics.github.stars || 0}
                    subtitle="Stars received"
                    isSmall
                  />
                  <StatsCard
                    title="Forks"
                    value={developer.metrics.github.forks || 0}
                    subtitle="Forks count"
                    isSmall
                  />
                  <StatsCard
                    title="Contributions"
                    value={developer.metrics.github.contributions || 0}
                    subtitle="This year"
                    isSmall
                  />
                </div>
              </div>
            )}

            {/* LeetCode Metrics */}
            {developer.metrics.leetcode && (
              <div className="bg-white rounded-lg shadow p-6 mb-6">
                <h3 className="text-xl font-bold text-gray-900 mb-4">LeetCode Stats</h3>
                <div className="grid grid-cols-2 md:grid-cols-4 gap-4">
                  <StatsCard
                    title="Problems Solved"
                    value={developer.metrics.leetcode.solved || 0}
                    subtitle="Total solved"
                    isSmall
                  />
                  <StatsCard
                    title="Easy"
                    value={developer.metrics.leetcode.easySolved || 0}
                    subtitle="Easy problems"
                    isSmall
                  />
                  <StatsCard
                    title="Medium"
                    value={developer.metrics.leetcode.mediumSolved || 0}
                    subtitle="Medium problems"
                    isSmall
                  />
                  <StatsCard
                    title="Hard"
                    value={developer.metrics.leetcode.hardSolved || 0}
                    subtitle="Hard problems"
                    isSmall
                  />
                </div>
              </div>
            )}

            {/* Social Metrics */}
            {developer.metrics.social && (
              <div className="bg-white rounded-lg shadow p-6">
                <h3 className="text-xl font-bold text-gray-900 mb-4">Social Stats</h3>
                <div className="grid grid-cols-2 gap-4">
                  <StatsCard
                    title="X Followers"
                    value={developer.metrics.social.x_followers || 0}
                    subtitle="Twitter/X followers"
                    isSmall
                  />
                  <StatsCard
                    title="LinkedIn Connections"
                    value={developer.metrics.social.linkedin_connections || 0}
                    subtitle="LinkedIn network"
                    isSmall
                  />
                </div>
              </div>
            )}
          </>
        )}

        {/* No Data State */}
        {developer.analysisStatus !== 'completed' && (
          <div className="bg-yellow-50 border border-yellow-200 rounded-lg p-6 text-center">
            <p className="text-yellow-800">
              {developer.analysisStatus === 'analyzing' && 'Analysis in progress...'}
              {developer.analysisStatus === 'pending' && 'No analysis data available. Run analysis to see metrics.'}
              {developer.analysisStatus === 'failed' && 'Analysis failed. Please try again.'}
            </p>
          </div>
        )}

        {/* City & Prosperity Section */}
        {developer.cityLevel && (
          <div className="bg-gradient-to-r from-blue-600 to-blue-800 text-white rounded-lg shadow p-8 mb-8 mt-8">
            <h3 className="text-2xl font-bold mb-6">Developer City</h3>
            <div className="grid grid-cols-1 md:grid-cols-3 gap-6">
              <div className="bg-white bg-opacity-10 rounded-lg p-4">
                <p className="text-blue-100 text-sm font-medium mb-2">City Level</p>
                <p className="text-4xl font-bold text-white">{developer.cityLevel}</p>
              </div>
              <div className="bg-white bg-opacity-10 rounded-lg p-4">
                <p className="text-blue-100 text-sm font-medium mb-2">Prosperity</p>
                <p className="text-4xl font-bold text-white">{developer.prosperity || 0}</p>
              </div>
              <div className="bg-white bg-opacity-10 rounded-lg p-4">
                <p className="text-blue-100 text-sm font-medium mb-2">Population</p>
                <p className="text-4xl font-bold text-white">{developer.population || 0}</p>
              </div>
            </div>
          </div>
        )}

        {/* Buildings Section */}
        {developer.buildings && Object.keys(developer.buildings).length > 0 && (
          <div className="bg-white rounded-lg shadow p-8 mb-8">
            <h3 className="text-2xl font-bold text-gray-900 mb-6">Achievements & Buildings</h3>
            <div className="grid grid-cols-2 md:grid-cols-4 gap-4">
              {Object.entries(developer.buildings).map(([key, building]) => (
                <div
                  key={key}
                  className={`p-4 rounded-lg border-2 transition ${
                    building.unlocked
                      ? 'border-green-500 bg-green-50'
                      : 'border-gray-300 bg-gray-50 opacity-60'
                  }`}
                >
                  <div className="text-3xl mb-2">{building.icon}</div>
                  <p className="font-bold text-sm text-gray-900">{building.name}</p>
                  <p className="text-2xl font-bold text-gray-900 my-1">Level {building.level}</p>
                  <p className="text-xs text-gray-600 mb-2">{building.nextDescription}</p>
                  
                  {/* Progress Bar */}
                  <div className="w-full bg-gray-300 rounded-full h-2 mb-2">
                    <div
                      className={`h-2 rounded-full transition ${
                        building.unlocked ? 'bg-green-500' : 'bg-gray-400'
                      }`}
                      style={{
                        width: `${Math.min((building.metric / building.nextRequired) * 100, 100)}%`
                      }}
                    />
                  </div>
                  
                  <p className="text-xs text-gray-600">
                    {building.metric} / {building.nextRequired}
                  </p>
                </div>
              ))}
            </div>
          </div>
        )}
      </main>
    </div>
  );
}
