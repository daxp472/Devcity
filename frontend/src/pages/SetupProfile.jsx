import React, { useState } from 'react';
import { useNavigate } from 'react-router-dom';
import { useAuth } from '../context/AuthContext';
import api from '../lib/api';
import DeveloperForm from '../components/DeveloperForm';

export default function SetupProfile() {
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState('');
  const [success, setSuccess] = useState('');
  const navigate = useNavigate();
  const { user } = useAuth();

  const handleSubmit = async (formData) => {
    setLoading(true);
    setError('');
    setSuccess('');

    try {
      const response = await api.linkDeveloperProfile(formData);

      if (response.success) {
        setSuccess('✅ Profile created! Analyzing your data...');
        
        // Analyze the profile immediately
        setTimeout(async () => {
          try {
            await api.triggerAnalysis(response.developer._id);
            setTimeout(() => {
              navigate('/dashboard');
            }, 1500);
          } catch (err) {
            setTimeout(() => {
              navigate('/dashboard');
            }, 1500);
          }
        }, 1000);
      } else {
        setError(response.message || 'Failed to create profile');
      }
    } catch (err) {
      setError(err.response?.data?.error || 'An error occurred');
    } finally {
      setLoading(false);
    }
  };

  return (
    <div className="min-h-screen bg-gradient-to-br from-indigo-600 to-purple-600">
      {/* Header */}
      <div className="bg-gradient-to-r from-indigo-700 to-purple-700 text-white py-8 px-4">
        <div className="max-w-2xl mx-auto text-center">
          <h1 className="text-4xl font-bold mb-2">Welcome to DevCity! 🌃</h1>
          <p className="text-lg text-indigo-100">
            Connect your developer accounts to get started
          </p>
        </div>
      </div>

      {/* Main Content */}
      <div className="max-w-2xl mx-auto px-4 py-12">
        <div className="bg-white rounded-lg shadow-xl p-8">
          <div className="mb-8">
            <h2 className="text-2xl font-bold text-gray-900 mb-2">
              👋 Hello, {user?.username}!
            </h2>
            <p className="text-gray-600">
              Let's set up your developer profile by connecting your coding platforms. You can connect all 6 platforms or choose the ones you want.
            </p>
          </div>

          {error && (
            <div className="mb-6 p-4 bg-red-50 border border-red-200 rounded-lg text-red-700">
              {error}
            </div>
          )}

          {success && (
            <div className="mb-6 p-4 bg-green-50 border border-green-200 rounded-lg text-green-700">
              {success}
            </div>
          )}

          <div className="bg-blue-50 border border-blue-200 rounded-lg p-4 mb-8">
            <p className="text-blue-800 text-sm">
              <span className="font-semibold">💡 Pro Tip:</span> After linking your accounts, we'll analyze your GitHub and LeetCode profiles to calculate your DevScore and create your city!
            </p>
          </div>

          <DeveloperForm onSubmit={handleSubmit} loading={loading} />

          <div className="mt-8 pt-8 border-t border-gray-200">
            <h3 className="font-semibold text-gray-900 mb-4">🏗️ What happens next?</h3>
            <ul className="space-y-3 text-gray-600 text-sm">
              <li className="flex gap-3">
                <span className="text-blue-600 font-bold">1.</span>
                <span>We'll fetch your data from GitHub and LeetCode</span>
              </li>
              <li className="flex gap-3">
                <span className="text-blue-600 font-bold">2.</span>
                <span>Calculate your DevScore based on your contributions</span>
              </li>
              <li className="flex gap-3">
                <span className="text-blue-600 font-bold">3.</span>
                <span>Create your developer city with buildings and levels</span>
              </li>
              <li className="flex gap-3">
                <span className="text-blue-600 font-bold">4.</span>
                <span>View your profile on the dashboard</span>
              </li>
            </ul>
          </div>
        </div>

        <div className="mt-8 text-center text-white text-sm">
          <p>Want to explore first? <a href="/explore" className="underline hover:text-indigo-200 transition">Browse developers →</a></p>
        </div>
      </div>
    </div>
  );
}
