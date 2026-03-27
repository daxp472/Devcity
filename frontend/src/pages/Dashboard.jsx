import React, { useState, useEffect } from 'react';
import { useNavigate } from 'react-router-dom';
import { useAuth } from '../context/AuthContext';
import api from '../lib/api';
import DeveloperCard from '../components/DeveloperCard';
import BuildingsGrid from '../components/BuildingsGrid';
import LoadingSpinner from '../components/LoadingSpinner';

export default function Dashboard() {
  const [developers, setDevelopers] = useState([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState('');
  const navigate = useNavigate();
  const { user, logout } = useAuth();

  useEffect(() => {
    if (!user) {
      navigate('/login');
    } else {
      fetchDevelopers();
    }
  }, [user, navigate]);

  const fetchDevelopers = async () => {
    setLoading(true);
    try {
      const response = await api.getDeveloperProfiles();
      if (response.success) {
        setDevelopers(response.developers);
      }
    } catch (err) {
      setError('Failed to load developer profiles');
    } finally {
      setLoading(false);
    }
  };

  const handleAnalyze = async (developerId) => {
    try {
      const response = await api.triggerAnalysis(developerId);
      if (response.success) {
        await fetchDevelopers();
      } else {
        setError(response.message);
      }
    } catch (err) {
      setError('Failed to trigger analysis');
    }
  };

  const handleDelete = async (developerId) => {
    if (window.confirm('Are you sure you want to delete this profile?')) {
      try {
        const response = await api.deleteDeveloperProfile(developerId);
        if (response.success) {
          await fetchDevelopers();
        }
      } catch (err) {
        setError('Failed to delete profile');
      }
    }
  };

  const handleLogout = () => {
    logout();
    navigate('/login');
  };

  return (
    <div className="min-h-screen bg-gray-50">
      {/* Header */}
      <header className="bg-white border-b border-gray-200 sticky top-0 z-50">
        <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
          <div className="flex justify-between items-center h-16">
            <h1 className="text-2xl font-bold text-gray-900">DevCity</h1>
            <div className="flex items-center gap-4">
              <span className="text-gray-600">{user?.username}</span>
              <button
                onClick={handleLogout}
                className="px-4 py-2 bg-red-600 hover:bg-red-700 text-white rounded-lg transition"
              >
                Logout
              </button>
            </div>
          </div>
        </div>
      </header>

      {/* Main Content */}
      <main className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-8">
        {error && (
          <div className="mb-4 p-4 bg-red-50 border border-red-200 rounded text-red-700">
            {error}
          </div>
        )}

        {loading ? (
          <LoadingSpinner />
        ) : developers.length === 0 ? (
          <div className="text-center py-16 bg-white rounded-lg shadow">
            <div className="mb-4 text-6xl">🎮</div>
            <p className="text-gray-900 text-2xl font-bold mb-2">Welcome to DevCity!</p>
            <p className="text-gray-600 text-lg mb-6">You haven't created any developer profiles yet.</p>
            <button
              onClick={() => navigate('/setup-profile')}
              className="px-6 py-3 bg-blue-600 hover:bg-blue-700 text-white font-medium rounded-lg transition inline-flex items-center gap-2"
            >
              🔗 Create Your First Profile
            </button>
          </div>
        ) : (
          <>
            <div className="mb-6">
              <h2 className="text-3xl font-bold text-gray-900 mb-2">Your Developer Profiles</h2>
              <p className="text-gray-600">Click on a profile to view detailed analytics and your city</p>
            </div>
            
            <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-6">
              {developers.map((developer) => (
                <div key={developer._id}>
                  <DeveloperCard
                    developer={developer}
                    onAnalyze={() => handleAnalyze(developer._id)}
                    onDelete={() => handleDelete(developer._id)}
                    onViewReport={() => navigate(`/report/${developer._id}`)}
                  />

                  {/* Render buildings outside (below) the card for better visual separation */}
                  <div className="mt-3">
                    <BuildingsGrid developerId={developer._id} developer={developer} />
                  </div>
                </div>
              ))}
            </div>
          </>
        )}
      </main>
    </div>
  );
}
