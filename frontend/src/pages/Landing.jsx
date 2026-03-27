import React from 'react';
import { useNavigate } from 'react-router-dom';
import { useAuth } from '../context/AuthContext';

export default function Landing() {
  const navigate = useNavigate();
  const { user } = useAuth();

  if (user) {
    navigate('/dashboard');
    return null;
  }

  return (
    <div className="min-h-screen bg-gradient-to-br from-blue-600 to-blue-800">
      {/* Header */}
      <header className="bg-white/10 backdrop-blur-md sticky top-0 z-50">
        <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
          <div className="flex justify-between items-center h-16">
            <h1 className="text-2xl font-bold text-white">🌍 Developer City</h1>
            <div className="flex gap-4 items-center">
              <button
                onClick={() => navigate('/world')}
                className="px-4 py-2 text-white/80 hover:text-white transition"
              >
                🗺️ Explore World
              </button>
              <button
                onClick={() => navigate('/leaderboard')}
                className="px-4 py-2 text-white/80 hover:text-white transition"
              >
                🏆 Leaderboard
              </button>
              <button
                onClick={() => navigate('/login')}
                className="px-6 py-2 bg-white/20 hover:bg-white/30 text-white rounded-lg transition"
              >
                Sign In
              </button>
              <button
                onClick={() => navigate('/register')}
                className="px-6 py-2 bg-white text-blue-600 hover:bg-gray-100 rounded-lg font-medium transition"
              >
                Get Started
              </button>
            </div>
          </div>
        </div>
      </header>

      {/* Hero Section */}
      <section className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-20">
        <div className="text-center mb-12">
          <h2 className="text-5xl md:text-6xl font-bold text-white mb-4">
            Build Your Developer City
          </h2>
          <p className="text-xl text-white/80 mb-8 max-w-2xl mx-auto">
            Create your own digital city and watch it grow as you level up! 
            Analyze your skills, build achievements, and explore a world of developers.
          </p>
          <div className="flex gap-4 justify-center">
            <button
              onClick={() => navigate('/register')}
              className="px-8 py-4 bg-white text-blue-600 rounded-lg font-bold text-lg hover:bg-gray-100 transition"
            >
              Start Your City
            </button>
            <button
              onClick={() => navigate('/world')}
              className="px-8 py-4 bg-white/20 text-white rounded-lg font-bold text-lg hover:bg-white/30 transition border border-white/50"
            >
              Explore World
            </button>
          </div>
        </div>
      </section>

      {/* City Progression */}
      <section className="bg-white/10 backdrop-blur-md py-16">
        <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
          <h3 className="text-3xl font-bold text-white text-center mb-12">
            🏘️ Watch Your City Grow
          </h3>
          <div className="grid grid-cols-1 md:grid-cols-4 gap-8">
            <div className="bg-white/10 backdrop-blur rounded-lg p-8 text-center hover:bg-white/20 transition border border-green-500/50">
              <div className="text-5xl mb-4">🏘️</div>
              <h4 className="text-xl font-bold text-white mb-2">Level 1 - Village</h4>
              <p className="text-white/70">Your journey begins here with a small village</p>
            </div>

            <div className="bg-white/10 backdrop-blur rounded-lg p-8 text-center hover:bg-white/20 transition border border-blue-500/50">
              <div className="text-5xl mb-4">🏙️</div>
              <h4 className="text-xl font-bold text-white mb-2">Level 5 - Town</h4>
              <p className="text-white/70">Grow to a bustling town with new buildings</p>
            </div>

            <div className="bg-white/10 backdrop-blur rounded-lg p-8 text-center hover:bg-white/20 transition border border-purple-500/50">
              <div className="text-5xl mb-4">🌆</div>
              <h4 className="text-xl font-bold text-white mb-2">Level 10 - City</h4>
              <p className="text-white/70">Expand to a thriving city with many districts</p>
            </div>

            <div className="bg-white/10 backdrop-blur rounded-lg p-8 text-center hover:bg-white/20 transition border border-yellow-500/50">
              <div className="text-5xl mb-4">🌃</div>
              <h4 className="text-xl font-bold text-white mb-2">Level 20 - Tech Metropolis</h4>
              <p className="text-white/70">Reach the pinnacle with a futuristic metropolis</p>
            </div>
          </div>
        </div>
      </section>

      {/* Buildings & Achievements */}
      <section className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-16">
        <h3 className="text-3xl font-bold text-white text-center mb-12">
          🏆 Unlock Amazing Buildings
        </h3>
        <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-4 gap-8">
          <div className="bg-white/10 backdrop-blur rounded-lg p-8 hover:bg-white/20 transition">
            <div className="text-4xl mb-4">🏭</div>
            <h4 className="text-xl font-bold text-white mb-2">Code Factory - Lvl 6</h4>
            <p className="text-white/70">High repository output and contributions</p>
          </div>

          <div className="bg-white/10 backdrop-blur rounded-lg p-8 hover:bg-white/20 transition">
            <div className="text-4xl mb-4">⚡</div>
            <h4 className="text-xl font-bold text-white mb-2">Algorithm Arena - Lvl 4</h4>
            <p className="text-white/70">Master problem-solving on LeetCode</p>
          </div>

          <div className="bg-white/10 backdrop-blur rounded-lg p-8 hover:bg-white/20 transition">
            <div className="text-4xl mb-4">🔬</div>
            <h4 className="text-xl font-bold text-white mb-2">Open Source Lab - Lvl 3</h4>
            <p className="text-white/70">Contribute to open source projects</p>
          </div>

          <div className="bg-white/10 backdrop-blur rounded-lg p-8 hover:bg-white/20 transition">
            <div className="text-4xl mb-4">📢</div>
            <h4 className="text-xl font-bold text-white mb-2">Media Tower - Lvl 5</h4>
            <p className="text-white/70">Build your social presence and followers</p>
          </div>

          <div className="bg-white/10 backdrop-blur rounded-lg p-8 hover:bg-white/20 transition">
            <div className="text-4xl mb-4">☁️</div>
            <h4 className="text-xl font-bold text-white mb-2">Cloud Architect - Lvl 8</h4>
            <p className="text-white/70">Master cloud infrastructure</p>
          </div>

          <div className="bg-white/10 backdrop-blur rounded-lg p-8 hover:bg-white/20 transition">
            <div className="text-4xl mb-4">🤖</div>
            <h4 className="text-xl font-bold text-white mb-2">AI Pioneer - Lvl 12</h4>
            <p className="text-white/70">Dive deep into AI and machine learning</p>
          </div>

          <div className="bg-white/10 backdrop-blur rounded-lg p-8 hover:bg-white/20 transition">
            <div className="text-4xl mb-4">📊</div>
            <h4 className="text-xl font-bold text-white mb-2">Data Scientist - Lvl 10</h4>
            <p className="text-white/70">Excel in data analysis and visualization</p>
          </div>

          <div className="bg-white/10 backdrop-blur rounded-lg p-8 hover:bg-white/20 transition">
            <div className="text-4xl mb-4">⚙️</div>
            <h4 className="text-xl font-bold text-white mb-2">DevOps Master - Lvl 15</h4>
            <p className="text-white/70">Master deployment and infrastructure</p>
          </div>
        </div>
      </section>

      {/* Features Section */}
      <section className="bg-white/10 backdrop-blur-md py-16">
        <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
          <h3 className="text-3xl font-bold text-white text-center mb-12">
            Powerful Features
          </h3>
          <div className="grid grid-cols-1 md:grid-cols-3 gap-8">
            <div className="bg-white/10 backdrop-blur rounded-lg p-8 hover:bg-white/20 transition">
              <div className="text-4xl mb-4">📊</div>
              <h4 className="text-xl font-bold text-white mb-2">DevScore Analytics</h4>
              <p className="text-white/70">
                Get your unique DevScore based on your contributions across all platforms
              </p>
            </div>

            <div className="bg-white/10 backdrop-blur rounded-lg p-8 hover:bg-white/20 transition">
              <div className="text-4xl mb-4">🗺️</div>
              <h4 className="text-xl font-bold text-white mb-2">Explore the World</h4>
              <p className="text-white/70">
                Visit other developers' cities, see their achievements, and compare on leaderboards
              </p>
            </div>

            <div className="bg-white/10 backdrop-blur rounded-lg p-8 hover:bg-white/20 transition">
              <div className="text-4xl mb-4">🎮</div>
              <h4 className="text-xl font-bold text-white mb-2">3D City Visualization</h4>
              <p className="text-white/70">
                Watch your city come to life in stunning 3D with interactive visualization
              </p>
            </div>

            <div className="bg-white/10 backdrop-blur rounded-lg p-8 hover:bg-white/20 transition">
              <div className="text-4xl mb-4">🔗</div>
              <h4 className="text-xl font-bold text-white mb-2">Multi-Platform Support</h4>
              <p className="text-white/70">
                Link your GitHub, LeetCode, X, and LinkedIn profiles in one place
              </p>
            </div>

            <div className="bg-white/10 backdrop-blur rounded-lg p-8 hover:bg-white/20 transition">
              <div className="text-4xl mb-4">🏆</div>
              <h4 className="text-xl font-bold text-white mb-2">Global Leaderboard</h4>
              <p className="text-white/70">
                Compete with developers worldwide and climb the rankings
              </p>
            </div>

            <div className="bg-white/10 backdrop-blur rounded-lg p-8 hover:bg-white/20 transition">
              <div className="text-4xl mb-4">⚡</div>
              <h4 className="text-xl font-bold text-white mb-2">Real-Time Analysis</h4>
              <p className="text-white/70">
                Get instant results with up-to-date data from all platforms
              </p>
            </div>
          </div>
        </div>
      </section>

      {/* How It Works */}
      <section className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-16">
        <h3 className="text-3xl font-bold text-white text-center mb-12">
          How It Works
        </h3>
        <div className="grid grid-cols-1 md:grid-cols-3 gap-8">
          <div className="text-center">
            <div className="w-12 h-12 bg-white/20 rounded-full flex items-center justify-center mx-auto mb-4 text-white font-bold text-xl">
              1
            </div>
            <h4 className="text-xl font-bold text-white mb-2">Create Account</h4>
            <p className="text-white/70">Sign up with your email and generate your city name</p>
          </div>
          <div className="text-center">
            <div className="w-12 h-12 bg-white/20 rounded-full flex items-center justify-center mx-auto mb-4 text-white font-bold text-xl">
              2
            </div>
            <h4 className="text-xl font-bold text-white mb-2">Link Profiles</h4>
            <p className="text-white/70">Connect your GitHub, LeetCode, X, and LinkedIn accounts</p>
          </div>
          <div className="text-center">
            <div className="w-12 h-12 bg-white/20 rounded-full flex items-center justify-center mx-auto mb-4 text-white font-bold text-xl">
              3
            </div>
            <h4 className="text-xl font-bold text-white mb-2">Watch City Grow</h4>
            <p className="text-white/70">Unlock buildings and level up as you achieve more</p>
          </div>
        </div>
      </section>

      {/* World Stats */}
      <section className="bg-white/10 backdrop-blur-md py-12">
        <div className="max-w-4xl mx-auto px-4 sm:px-6 lg:px-8 text-center">
          <h3 className="text-3xl font-bold text-white mb-4">
            Join the Developer City World
          </h3>
          <p className="text-white/70 mb-8">
            Explore thousands of developer cities, compete on leaderboards, and build your digital empire
          </p>
          <div className="flex gap-4 justify-center">
            <button
              onClick={() => navigate('/world')}
              className="px-8 py-4 bg-white/20 text-white rounded-lg font-bold text-lg hover:bg-white/30 transition border border-white/50"
            >
              Explore Now
            </button>
            <button
              onClick={() => navigate('/register')}
              className="px-8 py-4 bg-white text-blue-600 rounded-lg font-bold text-lg hover:bg-gray-100 transition"
            >
              Create Your City
            </button>
          </div>
        </div>
      </section>

      {/* Footer */}
      <footer className="border-t border-white/20 py-8">
        <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 text-center text-white/70">
          <p>&copy; 2026 Developer City. Build Your Legacy. Explore the World.</p>
        </div>
      </footer>
    </div>
  );
}
