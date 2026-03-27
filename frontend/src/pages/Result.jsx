import { useEffect, useState } from 'react';
import { useParams, useNavigate } from 'react-router-dom';
import DeveloperCard from '../components/DeveloperCard';
import StatsCard from '../components/StatsCard';
import LoadingSpinner from '../components/LoadingSpinner';
import { api } from '../lib/api';

export default function Result() {
  const { username } = useParams();
  const navigate = useNavigate();
  const [developer, setDeveloper] = useState(null);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState('');

  useEffect(() => {
    fetchDeveloper();
  }, [username]);

  const fetchDeveloper = async () => {
    try {
      const response = await api.getDeveloper(username);

      if (response.success) {
        setDeveloper(response.developer);
      } else {
        setError(response.message || 'Failed to fetch developer data');
      }
    } catch (err) {
      setError('An error occurred while fetching data');
      console.error('Error:', err);
    } finally {
      setLoading(false);
    }
  };

  if (loading) {
    return <LoadingSpinner />;
  }

  if (error) {
    return (
      <div className="min-h-screen bg-gradient-to-br from-gray-50 to-gray-100 flex items-center justify-center">
        <div className="bg-white rounded-lg shadow-xl p-8 max-w-md">
          <h2 className="text-2xl font-bold text-red-600 mb-4">Error</h2>
          <p className="text-gray-700 mb-6">{error}</p>
          <button
            onClick={() => navigate('/')}
            className="w-full bg-primary-600 text-white py-2 px-4 rounded-lg hover:bg-primary-700 transition-colors"
          >
            Go Back
          </button>
        </div>
      </div>
    );
  }

  if (!developer) {
    return null;
  }

  const githubStats = [
    { label: 'Repositories', value: developer.github_repos },
    { label: 'Stars', value: developer.github_stars },
    { label: 'Forks', value: developer.github_forks },
    { label: 'Followers', value: developer.github_followers },
  ];

  const leetcodeStats = [
    { label: 'Problems Solved', value: developer.leetcode_solved },
  ];

  const socialStats = [
    { label: 'X Followers', value: developer.x_followers || 0 },
    { label: 'LinkedIn Followers', value: developer.linkedin_followers || 0 },
  ];

  return (
    <div className="min-h-screen bg-gradient-to-br from-gray-50 to-gray-100">
      <div className="container mx-auto px-4 py-12">
        <button
          onClick={() => navigate('/')}
          className="mb-6 text-primary-600 hover:text-primary-700 font-medium flex items-center"
        >
          &larr; Back to Home
        </button>

        <div className="max-w-6xl mx-auto">
          <div className="text-center mb-8">
            <h1 className="text-4xl font-bold text-gray-900 mb-2">
              Developer Analysis Results
            </h1>
            <p className="text-gray-600">Complete activity overview and DevScore calculation</p>
          </div>

          <div className="grid grid-cols-1 lg:grid-cols-2 gap-6 mb-6">
            <div className="lg:col-span-2">
              <DeveloperCard developer={developer} />
            </div>

            <StatsCard title="GitHub Stats" stats={githubStats} icon="💻" />
            <StatsCard title="LeetCode Stats" stats={leetcodeStats} icon="🧩" />

            {(developer.x_followers > 0 || developer.linkedin_followers > 0) && (
              <div className="lg:col-span-2">
                <StatsCard title="Social Media Stats" stats={socialStats} icon="🌐" />
              </div>
            )}
          </div>

          <div className="bg-white rounded-lg shadow-lg p-6">
            <h3 className="text-xl font-semibold text-gray-800 mb-4">Score Breakdown</h3>
            <div className="space-y-2 text-sm text-gray-600">
              <p>DevScore Formula: (repos × 5) + (followers × 2) + (stars × 3) + (leetcode_solved × 2)</p>
              <div className="grid grid-cols-2 md:grid-cols-4 gap-4 mt-4">
                <div className="bg-gray-50 p-3 rounded">
                  <p className="text-xs text-gray-500">Repos</p>
                  <p className="font-semibold">{developer.github_repos} × 5 = {developer.github_repos * 5}</p>
                </div>
                <div className="bg-gray-50 p-3 rounded">
                  <p className="text-xs text-gray-500">Followers</p>
                  <p className="font-semibold">{developer.github_followers} × 2 = {developer.github_followers * 2}</p>
                </div>
                <div className="bg-gray-50 p-3 rounded">
                  <p className="text-xs text-gray-500">Stars</p>
                  <p className="font-semibold">{developer.github_stars} × 3 = {developer.github_stars * 3}</p>
                </div>
                <div className="bg-gray-50 p-3 rounded">
                  <p className="text-xs text-gray-500">LeetCode</p>
                  <p className="font-semibold">{developer.leetcode_solved} × 2 = {developer.leetcode_solved * 2}</p>
                </div>
              </div>
            </div>
          </div>
        </div>
      </div>
    </div>
  );
}
