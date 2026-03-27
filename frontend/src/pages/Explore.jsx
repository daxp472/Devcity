import React, { useEffect, useState } from 'react';
import { useNavigate, useSearchParams } from 'react-router-dom';
import api from '../lib/api';
import LoadingSpinner from '../components/LoadingSpinner';

const Explore = () => {
  const navigate = useNavigate();
  const [searchParams] = useSearchParams();
  const [exploreData, setExploreData] = useState(null);
  const [selectedSkill, setSelectedSkill] = useState('github');
  const [skillDevelopers, setSkillDevelopers] = useState([]);
  const [loading, setLoading] = useState(true);
  const [skillLoading, setSkillLoading] = useState(false);

  const skills = [
    { key: 'github', label: 'GitHub', icon: '🐙' },
    { key: 'leetcode', label: 'LeetCode', icon: '💻' },
    { key: 'hackerrank', label: 'HackerRank', icon: '🏆' },
    { key: 'stackoverflow', label: 'Stack Overflow', icon: '📚' },
    { key: 'x', label: 'X (Twitter)', icon: '🔥' },
    { key: 'linkedin', label: 'LinkedIn', icon: '💼' }
  ];

  useEffect(() => {
    fetchExploreData();
    const initialSkill = searchParams.get('skill') || 'github';
    setSelectedSkill(initialSkill);
    fetchSkillDevelopers(initialSkill);
  }, [searchParams]);

  const fetchExploreData = async () => {
    try {
      setLoading(true);
      const response = await api.get('/city/explore');
      setExploreData(response.data);
    } catch (error) {
      console.error('Failed to fetch explore data:', error);
    } finally {
      setLoading(false);
    }
  };

  const fetchSkillDevelopers = async (skill) => {
    try {
      setSkillLoading(true);
      const response = await api.get(`/city/skill/${skill}`, {
        params: { page: 1, limit: 20 }
      });
      setSkillDevelopers(response.data.developers || []);
    } catch (error) {
      console.error('Failed to fetch developers by skill:', error);
    } finally {
      setSkillLoading(false);
    }
  };

  const handleSkillChange = (skill) => {
    setSelectedSkill(skill);
    fetchSkillDevelopers(skill);
  };

  const goToProfile = (developerId) => {
    navigate(`/report/${developerId}`);
  };

  if (loading) return <LoadingSpinner />;

  return (
    <div className="min-h-screen bg-gradient-to-br from-indigo-900 via-slate-900 to-slate-800">
      {/* Header */}
      <div className="bg-gradient-to-r from-indigo-600 to-purple-600 text-white py-12 px-4">
        <div className="max-w-6xl mx-auto">
          <h1 className="text-5xl font-bold mb-4">🌍 Explore Developers</h1>
          <p className="text-lg text-indigo-100">
            Discover talented developers across the platform
          </p>
        </div>
      </div>

      <div className="max-w-6xl mx-auto px-4 py-12">
        {/* Stats Overview */}
        {exploreData && (
          <>
            {/* Platform Stats */}
            <div className="mb-12">
              <h2 className="text-3xl font-bold text-white mb-6">📊 Platform Activity</h2>
              <div className="grid grid-cols-2 md:grid-cols-3 lg:grid-cols-6 gap-4">
                {skills.map((skill) => (
                  <div
                    key={skill.key}
                    className="bg-slate-800 border border-slate-700 rounded-lg p-4 text-center hover:border-indigo-500 transition cursor-pointer"
                    onClick={() => handleSkillChange(skill.key)}
                  >
                    <div className="text-3xl mb-2">{skill.icon}</div>
                    <p className="text-slate-400 text-sm mb-2">{skill.label}</p>
                    <p className="text-2xl font-bold text-indigo-400">
                      {exploreData.platformStats?.[skill.key] || 0}
                    </p>
                  </div>
                ))}
              </div>
            </div>

            {/* Top Developers This Month */}
            {exploreData.topDevelopersCurrent && exploreData.topDevelopersCurrent.length > 0 && (
              <div className="mb-12">
                <h2 className="text-3xl font-bold text-white mb-6">🔥 Trending This Month</h2>
                <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-5 gap-4">
                  {exploreData.topDevelopersCurrent.map((dev, idx) => (
                    <div
                      key={dev._id}
                      className="bg-slate-800 border border-slate-700 rounded-lg p-4 hover:border-yellow-500 transition cursor-pointer"
                      onClick={() => goToProfile(dev._id)}
                    >
                      <div className="text-2xl mb-2">
                        {idx === 0 ? '🥇' : idx === 1 ? '🥈' : idx === 2 ? '🥉' : `#${idx + 1}`}
                      </div>
                      <p className="text-yellow-400 font-semibold text-sm mb-1">
                        {dev.developer_level || 'Unknown'}
                      </p>
                      <p className="text-white font-semibold mb-2">DevScore: {dev.devScore}</p>
                      <p className="text-slate-400 text-xs">
                        Updated {new Date(dev.lastEditedAt || dev.updatedAt).toLocaleDateString()}
                      </p>
                    </div>
                  ))}
                </div>
              </div>
            )}

            {/* Developer Level Distribution */}
            {exploreData.levelDistribution && (
              <div className="mb-12">
                <h2 className="text-3xl font-bold text-white mb-6">📈 Developer Levels</h2>
                <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
                  <div className="bg-slate-800 border border-slate-700 rounded-lg p-6">
                    {exploreData.levelDistribution.map((item) => (
                      <div key={item._id} className="mb-4">
                        <div className="flex justify-between items-center mb-2">
                          <span className="text-white font-semibold">{item._id || 'Unknown'}</span>
                          <span className="text-indigo-400 font-bold">{item.count}</span>
                        </div>
                        <div className="w-full bg-slate-700 rounded-full h-2">
                          <div
                            className="bg-indigo-500 h-2 rounded-full transition-all"
                            style={{
                              width: `${(item.count / Math.max(...exploreData.levelDistribution.map(d => d.count))) * 100}%`
                            }}
                          ></div>
                        </div>
                      </div>
                    ))}
                  </div>
                  <div className="bg-slate-800 border border-slate-700 rounded-lg p-6">
                    <p className="text-slate-400 mb-4 text-center">Total Developers</p>
                    <p className="text-5xl font-bold text-center text-indigo-400">
                      {exploreData.totalDevelopers || 0}
                    </p>
                  </div>
                </div>
              </div>
            )}
          </>
        )}

        {/* Developers by Skill */}
        <div>
          <h2 className="text-3xl font-bold text-white mb-6">
            👥 Developers by Skill: {skills.find(s => s.key === selectedSkill)?.label}
          </h2>

          {skillLoading ? (
            <LoadingSpinner />
          ) : skillDevelopers.length === 0 ? (
            <div className="bg-slate-800 border border-slate-700 rounded-lg p-8 text-center">
              <p className="text-slate-400 text-lg">No developers found with this skill</p>
            </div>
          ) : (
            <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-6">
              {skillDevelopers.map((dev, idx) => (
                <div
                  key={dev._id}
                  className="bg-slate-800 border border-slate-700 rounded-lg p-6 hover:border-indigo-500 hover:shadow-lg hover:shadow-indigo-500/20 transition cursor-pointer"
                  onClick={() => goToProfile(dev._id)}
                >
                  <div className="flex items-start justify-between mb-4">
                    <div>
                      <p className="text-indigo-400 text-sm font-semibold mb-1">
                        {dev.developer_level}
                      </p>
                      <p className="text-white font-bold text-lg">DevScore: {dev.devScore}</p>
                    </div>
                    <span className="text-2xl">#️⃣ {idx + 1}</span>
                  </div>

                  {/* Buildings Preview */}
                  {dev.buildings && Object.keys(dev.buildings).length > 0 && (
                    <div className="mb-4">
                      <p className="text-slate-400 text-xs mb-2">Buildings</p>
                      <div className="flex gap-2 flex-wrap">
                        {Object.entries(dev.buildings)
                          .slice(0, 3)
                          .map(([key, building]) => (
                            <span
                              key={key}
                              className="inline-flex items-center gap-1 px-2 py-1 bg-slate-700 rounded text-xs"
                            >
                              <span>{building.icon}</span>
                              <span className="text-slate-300">{building.level}</span>
                            </span>
                          ))}
                        {Object.keys(dev.buildings).length > 3 && (
                          <span className="text-xs text-slate-400 px-2 py-1">
                            +{Object.keys(dev.buildings).length - 3} more
                          </span>
                        )}
                      </div>
                    </div>
                  )}

                  {/* City Data */}
                  {dev.cityLevel && (
                    <div className="grid grid-cols-2 gap-2 text-xs">
                      <div className="bg-slate-700 p-2 rounded text-center">
                        <p className="text-slate-400">City</p>
                        <p className="text-indigo-400 font-semibold">{dev.cityLevel}</p>
                      </div>
                      <div className="bg-slate-700 p-2 rounded text-center">
                        <p className="text-slate-400">Prosperity</p>
                        <p className="text-indigo-400 font-semibold">{dev.prosperity}%</p>
                      </div>
                    </div>
                  )}

                  <div className="mt-4 pt-4 border-t border-slate-700">
                    <p className="text-slate-400 text-xs">
                      Last updated: {new Date(dev.lastEditedAt || dev.updatedAt).toLocaleDateString()}
                    </p>
                  </div>
                </div>
              ))}
            </div>
          )}
        </div>
      </div>
    </div>
  );
};

export default Explore;
