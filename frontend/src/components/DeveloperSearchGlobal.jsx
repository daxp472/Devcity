import React, { useState } from 'react';
import axios from 'axios';
import './DeveloperSearchGlobal.css';

/**
 * DeveloperSearchGlobal Component
 * Search for any developer worldwide by username
 * View their city, buildings, and metrics
 */

export default function DeveloperSearchGlobal() {
  const [searchQuery, setSearchQuery] = useState('');
  const [results, setResults] = useState([]);
  const [loading, setLoading] = useState(false);
  const [selectedDev, setSelectedDev] = useState(null);
  const [searchPerformed, setSearchPerformed] = useState(false);

  const handleSearch = async (e) => {
    e.preventDefault();
    if (!searchQuery.trim()) return;

    try {
      setLoading(true);
      setSearchPerformed(true);
      
      const token = localStorage.getItem('token');
      const response = await axios.get(
        `/api/developers/search?query=${encodeURIComponent(searchQuery)}`,
        { headers: { Authorization: `Bearer ${token}` } }
      );

      setResults(response.data.developers || []);
    } catch (error) {
      setResults([]);
      console.error('Search failed:', error);
    } finally {
      setLoading(false);
    }
  };

  const viewCity = async (developerId) => {
    try {
      const token = localStorage.getItem('token');
      const response = await axios.get(
        `/api/developers/${developerId}/public`,
        { headers: { Authorization: `Bearer ${token}` } }
      );
      
      setSelectedDev(response.data);
    } catch (error) {
      console.error('Failed to load city:', error);
    }
  };

  return (
    <div className="dev-search-global">
      {/* Search Header */}
      <div className="search-header">
        <h1>🌍 Global Developer City Explorer</h1>
        <p>Search for any developer and explore their city!</p>
      </div>

      {/* Search Bar */}
      <form className="search-form" onSubmit={handleSearch}>
        <div className="search-input-group">
          <input
            type="text"
            className="search-input"
            placeholder="Search by GitHub, LeetCode, or X username..."
            value={searchQuery}
            onChange={(e) => setSearchQuery(e.target.value)}
          />
          <button type="submit" className="search-btn" disabled={loading}>
            {loading ? '⏳ Searching...' : '🔍 Search'}
          </button>
        </div>
      </form>

      {/* Results View */}
      {!selectedDev ? (
        <div className="search-results">
          {searchPerformed && results.length === 0 && !loading && (
            <div className="no-results">
              <p>😢 No developers found matching "{searchQuery}"</p>
              <p className="hint">Try searching by username</p>
            </div>
          )}

          {results.length > 0 && (
            <div>
              <h2>Found {results.length} Developer(s)</h2>
              <div className="developers-grid">
                {results.map((dev) => (
                  <div key={dev._id} className="developer-card-search">
                    <div className="dev-header">
                      <h3>{dev.username}</h3>
                      <span className="city-level">{dev.cityLevel}</span>
                    </div>

                    <div className="dev-stats">
                      <div className="stat">
                        <span className="label">DevScore</span>
                        <span className="value">{dev.devScore}</span>
                      </div>
                      <div className="stat">
                        <span className="label">Level</span>
                        <span className="value">{dev.developer_level}</span>
                      </div>
                      <div className="stat">
                        <span className="label">Quality</span>
                        <span className="value">{dev.quality_score}/100</span>
                      </div>
                    </div>

                    <div className="dev-info">
                      <p>📊 Prosperity: {dev.prosperity}%</p>
                      <p>👥 Population: {dev.population?.toLocaleString() || 0}</p>
                      <p>🏗️ Buildings: {Object.values(dev.buildings || {}).filter(b => b.unlocked).length}/8</p>
                    </div>

                    <button 
                      className="view-city-btn"
                      onClick={() => viewCity(dev._id)}
                    >
                      👁️ View City →
                    </button>
                  </div>
                ))}
              </div>
            </div>
          )}
        </div>
      ) : (
        /* City Detail View */
        <div className="city-detail-view">
          <button 
            className="back-btn"
            onClick={() => setSelectedDev(null)}
          >
            ← Back to Results
          </button>

          <div className="city-header-detail">
            <h2>⛩️ {selectedDev.cityLevel}</h2>
            <h3>{selectedDev.username}'s City</h3>
          </div>

          <div className="city-overview">
            <div className="overview-card">
              <h4>📊 DevScore</h4>
              <p className="big-num">{selectedDev.devScore}</p>
              <div className="progress-bar">
                <div style={{ width: `${selectedDev.devScore}%` }}></div>
              </div>
            </div>

            <div className="overview-card">
              <h4>🌟 Prosperity</h4>
              <p className="big-num">{selectedDev.prosperity}%</p>
              <div className="progress-bar">
                <div style={{ width: `${selectedDev.prosperity}%` }}></div>
              </div>
            </div>

            <div className="overview-card">
              <h4>👥 Population</h4>
              <p className="big-num">{selectedDev.population?.toLocaleString() || 0}</p>
            </div>

            <div className="overview-card">
              <h4>🎯 Level</h4>
              <p className="big-num">{selectedDev.developer_level}</p>
              <p style={{ fontSize: '0.9em' }}>{selectedDev.quality_score}/100</p>
            </div>
          </div>

          {/* Buildings */}
          <div className="buildings-section">
            <h3>🏗️ Buildings ({Object.keys(selectedDev.buildings || {}).filter(b => selectedDev.buildings[b].unlocked).length}/8)</h3>
            <div className="buildings-grid">
              {Object.entries(selectedDev.buildings || {}).map(([key, building]) => (
                <div key={key} className={`building-tile ${building.unlocked ? 'unlocked' : 'locked'}`}>
                  <div className="icon">{building.icon}</div>
                  <p className="name">{building.name}</p>
                  <p className="level">Lvl {building.level}</p>
                  {building.unlocked && (
                    <p className="progress">{building.metric}/{building.nextRequired}</p>
                  )}
                </div>
              ))}
            </div>
          </div>

          {/* Metrics */}
          <div className="metrics-detail">
            <h3>📈 Metrics</h3>
            <div className="metrics-three-col">
              <div className="metric-col">
                <h4>🐙 GitHub</h4>
                <ul>
                  <li>Repos: {selectedDev.metrics?.github?.repos || 0}</li>
                  <li>Stars: {selectedDev.metrics?.github?.stars || 0}</li>
                  <li>Followers: {selectedDev.metrics?.github?.followers || 0}</li>
                  <li>Forks: {selectedDev.metrics?.github?.forks || 0}</li>
                </ul>
              </div>
              <div className="metric-col">
                <h4>⚡ LeetCode</h4>
                <ul>
                  <li>Solved: {selectedDev.metrics?.leetcode?.solved || 0}</li>
                  <li>Easy: {selectedDev.metrics?.leetcode?.easySolved || 0}</li>
                  <li>Medium: {selectedDev.metrics?.leetcode?.mediumSolved || 0}</li>
                  <li>Hard: {selectedDev.metrics?.leetcode?.hardSolved || 0}</li>
                </ul>
              </div>
              <div className="metric-col">
                <h4>📢 Social</h4>
                <ul>
                  <li>X: {selectedDev.metrics?.social?.x_followers || 0}</li>
                  <li>LinkedIn: {selectedDev.metrics?.social?.linkedin_connections || 0}</li>
                </ul>
              </div>
            </div>
          </div>
        </div>
      )}
    </div>
  );
}
