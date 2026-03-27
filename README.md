# DevCity 🏙️ 

> **A Multi-Platform Developer Progression System with 3D World Map Visualization**

Build your digital city by contributing to open-source, solving coding challenges, and tracking progress across 6 major developer platforms.

[![MIT License](https://img.shields.io/badge/license-MIT-green.svg)](LICENSE)
[![Node.js](https://img.shields.io/badge/node.js-18+-green.svg)](https://nodejs.org/)
[![React](https://img.shields.io/badge/react-18+-blue.svg)](https://react.dev)
[![MongoDB](https://img.shields.io/badge/database-MongoDB-green.svg)](https://www.mongodb.com/)

---

## ✨ Features

### 🌍 World Map System
- **500+ Developer Profiles** - See all registered developers in a global grid view
- **3D City Visualization** - Real-time 3D world map (Three.js integration)
- **Interactive Bases** - Click any developer's base to view their complete profile
- **Leaderboards** - Top 5 global rankings by score, level, and activity

### 🏗️ Progressive Building System
- **14 Unique Buildings** - GitHub Hub, LeetCode Lab, HackerRank Tower, and more
- **5 Upgrade Levels** - Each building progresses based on platform metrics
- **4 City Types** - Village → Town → City → Tech Metropolis
- **Smart Unlocking** - Buildings unlock automatically based on real achievements

### 📊 Multi-Platform Integration
Track metrics from **6 major developer platforms**:
- ✅ **GitHub** (9 metrics) - Repositories, followers, contributions
- ✅ **LeetCode** (7 metrics) - Problems solved, rankings, contests
- ✅ **HackerRank** (5 metrics) - Certificates, scores, challenges
- ✅ **StackOverflow** (7 metrics) - Reputation, badges, answers
- ✅ **X/Twitter** (2 metrics) - Social engagement
- ✅ **LinkedIn** (2 metrics) - Professional network

### 🎯 Intelligent Scoring
- **DevScore Algorithm** - Weighted calculation across all platforms (0-10,000)
- **Real-Time Updates** - Scores refresh automatically via scheduled jobs
- **Prosperity Tracking** - Visual prosperity bar (0-100%)
- **Population System** - Track developer growth and engagement

### 🔐 API Key Management
- Store and manage platform API keys securely
- Auto-fetching real-time metrics from official APIs
- Enhanced rate limit handling
- Secure token storage (not logged or exposed)

---

## 🚀 Quick Start

### Prerequisites
- Node.js 18+
- MongoDB Atlas account
- Git

### Installation

```bash
# Clone repository
git clone https://github.com/yourusername/devcity.git
cd devcity

# Backend setup
cd backend
npm install
cp .env.example .env
# Add your MongoDB URI and API keys to .env
npm start

# Frontend setup (new terminal)
cd frontend
npm install
npm run dev
```

### Environment Variables

**Backend (.env)**
```
MONGODB_URI=mongodb+srv://username:password@cluster.mongodb.net/devcity
JWT_SECRET=your_jwt_secret_here
GITHUB_TOKEN=your_github_token
LEETCODE_API_KEY=your_leetcode_key
HACKERRANK_API_KEY=your_hackerrank_key
STACKOVERFLOW_KEY=your_stackoverflow_key
```

**Frontend (.env)**
```
VITE_API_URL=http://localhost:5000/api
```

---

## 📖 Documentation

- **[Quick Start Guide](docs/guides/WORLD_MAP_SETUP.md)** - Get running in 5 minutes
- **[Deployment Guide](docs/guides/DEPLOYMENT_GUIDE.md)** - Production deployment steps
- **[Architecture Overview](docs/architecture/ARCHITECTURE.md)** - System design and data flow
- **[API Reference](docs/api/PLATFORM_INTEGRATION_GUIDE.md)** - Complete API documentation
- **[Implementation Details](docs/guides/IMPLEMENTATION_SUMMARY.md)** - Feature breakdown

---

## 🏗️ Project Structure

```
DevCity/
├── backend/                    # Node.js + Express API
│   ├── models/                # MongoDB schemas
│   ├── controllers/           # Route handlers
│   ├── routes/                # API endpoints
│   ├── services/              # Business logic
│   ├── config/                # Configuration
│   └── jobs/                  # Scheduled tasks
├── frontend/                   # React 18 + Vite
│   ├── src/
│   │   ├── components/        # Reusable components
│   │   ├── pages/             # Page components
│   │   ├── lib/               # Utilities
│   │   └── styles/            # CSS files
│   └── vite.config.js
├── docs/                       # Documentation
│   ├── guides/                # Setup & deployment guides
│   ├── architecture/          # System design docs
│   └── api/                   # API reference
└── supabase/                   # Database migrations
```

---

## 🔌 API Endpoints

### Public Endpoints

```
GET  /api/developers/world/all
     Parameters: page, limit, sort, search
     Returns: Paginated list of all developers

GET  /api/developers/world/map
     Returns: 3D coordinate data for visualization

GET  /api/developers/stats/global
     Returns: Global statistics and distributions

GET  /api/developers/:id/public
     Returns: Public profile data

GET  /api/developers/:id/buildings
     Returns: Building progression data
```

### Protected Endpoints

```
PUT  /api/developers/:id/city-name
     Updates custom city name

POST /api/developers/:id/api-keys
     Stores platform API tokens

PUT  /api/developers/:id/profile
     Updates developer profile
```

---

## 🧪 Testing

```bash
# Backend tests
cd backend
npm test

# Run world map verification tests
node test-world-map.js

# Frontend tests
cd frontend
npm test
```

View test coverage in `/coverage` directory.

---

## 📊 Building System Details

### Tiers (Unlock Based on DevScore)

| Tier | Level | DevScore Range | Buildings |
|------|-------|-----------------|-----------|
| **Bronze** | 1-2 | 0-1000 | GitHub Hub, LeetCode Lab |
| **Silver** | 3-4 | 1001-3000 | +HackerRank Tower, +StackOverflow |
| **Gold** | 5-6 | 3001-6000 | +Twitter Station, +LinkedIn Court |
| **Platinum** | 7-8 | 6001-8000 | +Innovation Labs, +Research Institute |
| **Diamond** | 9-10 | 8001-10000 | +Archive, +Hall of Fame |

### Building Details

| Building | Platform | Metric | Max Level |
|----------|----------|--------|-----------|
| GitHub Hub | GitHub | Repositories | 5 |
| LeetCode Lab | LeetCode | Problems Solved | 5 |
| HackerRank Tower | HackerRank | Certifications | 5 |
| StackOverflow Plaza | StackOverflow | Reputation | 5 |
| Twitter Station | X/Twitter | Followers | 5 |
| LinkedIn Court | LinkedIn | Connections | 5 |
| Innovation Labs | All Combined | Total Contributions | 5 |
| Research Institute | All Combined | Problem Solving | 5 |
| Archive | All Combined | Documentation | 5 |
| Hall of Fame | All Combined | Overall Score | 5 |

---

## 🤝 Contributing

We welcome contributions! Please see [CONTRIBUTING.md](CONTRIBUTING.md) for guidelines.

### Development Process
1. Fork the repository
2. Create a feature branch (`git checkout -b feature/amazing-feature`)
3. Commit changes with clear messages
4. Push to the branch and open a Pull Request

### Code Standards
- **Backend**: Follow Express.js best practices
- **Frontend**: Follow React conventions and component structure
- **Testing**: Add tests for new features
- **Documentation**: Update docs for API changes

---

## 📜 License

This project is licensed under the MIT License - see [LICENSE](LICENSE) file for details.

---

## 🤝 Code of Conduct

This project adheres to the Contributor Covenant. Please see [CODE_OF_CONDUCT.md](CODE_OF_CONDUCT.md).

---

## 🔒 Security

If you discover a security vulnerability, please see [SECURITY.md](SECURITY.md) for reporting guidelines.

---

## 📞 Support

- **Issues**: [GitHub Issues](https://github.com/yourusername/devcity/issues)
- **Discussions**: [GitHub Discussions](https://github.com/yourusername/devcity/discussions)
- **Documentation**: Check [docs/](docs/) folder

---

## 🎯 Roadmap

### v1.0 (Current) ✅
- [x] World map visualization
- [x] Multi-platform integration (6 platforms)
- [x] Building progression system
- [x] Global leaderboards
- [x] API key management

### v1.1 (Planned)
- [ ] Social features (teams, guilds)
- [ ] Custom achievements and badges
- [ ] Mobile app
- [ ] Real-time notifications
- [ ] Advanced analytics dashboard

### v2.0 (Future)
- [ ] AI-powered challenges
- [ ] Streaming integrations
- [ ] Educational paths
- [ ] Marketplace system

---

## 📈 Project Stats

- **Contributors**: Open to all
- **Open Issues**: Check GitHub Issues
- **License**: MIT
- **Built With**: Node.js, React, MongoDB, Express, Vite, Three.js

---

## 🌟 Acknowledgments

- Built with modern web technologies
- Inspired by gaming progression systems
- Designed for developer community engagement
- Powered by open-source platforms

---

<div align="center">

**[🌐 Live Demo](#)** • **[📚 Documentation](docs/)** • **[🐛 Report Bug](https://github.com/yourusername/devcity/issues)** • **[💡 Request Feature](https://github.com/yourusername/devcity/issues)**

Made with ❤️ for developers, by developers

</div>
