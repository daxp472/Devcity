import { useState } from 'react';
import { useNavigate } from 'react-router-dom';
import DeveloperForm from '../components/DeveloperForm';
import { api } from '../lib/api';

export default function Home() {
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState('');
  const navigate = useNavigate();

  const handleSubmit = async (formData) => {
    setLoading(true);
    setError('');

    try {
      const createResponse = await api.createDeveloper(formData);

      if (!createResponse.success && createResponse.developer) {
        const analyzeResponse = await api.analyzeDeveloper(formData.github_username);

        if (analyzeResponse.success) {
          navigate(`/result/${formData.github_username}`);
        } else {
          setError(analyzeResponse.message || 'Failed to analyze developer');
        }
      } else if (createResponse.success) {
        const analyzeResponse = await api.analyzeDeveloper(formData.github_username);

        if (analyzeResponse.success) {
          navigate(`/result/${formData.github_username}`);
        } else {
          setError(analyzeResponse.message || 'Failed to analyze developer');
        }
      } else {
        setError(createResponse.message || 'Failed to create developer profile');
      }
    } catch (err) {
      setError('An error occurred. Please try again.');
      console.error('Error:', err);
    } finally {
      setLoading(false);
    }
  };

  return (
    <div className="min-h-screen bg-gradient-to-br from-gray-50 to-gray-100">
      <div className="container mx-auto px-4 py-12">
        <div className="max-w-2xl mx-auto">
          <div className="text-center mb-12">
            <h1 className="text-4xl font-bold text-gray-900 mb-4">
              Developer Activity Analyzer
            </h1>
            <p className="text-lg text-gray-600">
              Analyze developer activity across multiple platforms and get a comprehensive DevScore
            </p>
          </div>

          <div className="bg-white rounded-lg shadow-xl p-8">
            <h2 className="text-2xl font-semibold text-gray-800 mb-6">
              Enter Developer Information
            </h2>

            {error && (
              <div className="mb-6 bg-red-50 border border-red-200 text-red-700 px-4 py-3 rounded-lg">
                {error}
              </div>
            )}

            <DeveloperForm onSubmit={handleSubmit} loading={loading} />
          </div>

          <div className="mt-8 text-center">
            <p className="text-sm text-gray-600">
              DevScore is calculated based on GitHub repos, stars, followers, and LeetCode problems solved
            </p>
          </div>
        </div>
      </div>
    </div>
  );
}
