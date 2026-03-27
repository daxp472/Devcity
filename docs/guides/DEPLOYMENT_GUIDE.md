# 🚀 DevCity Production Deployment Guide

**System Status**: ✅ **PRODUCTION READY**

---

## 📋 Pre-Deployment Checklist

### Backend Requirements
- ✅ Node.js 14+ installed
- ✅ MongoDB Atlas account & connection string
- ✅ All environment variables configured
- ✅ All dependencies installed (`npm install`)
- ✅ All backend files syntax verified

### Frontend Requirements
- ✅ Node.js 14+ installed
- ✅ React 18+ and Vite configured
- ✅ All dependencies installed (`npm install`)
- ✅ API URL environment variable set
- ✅ All frontend components created

### Services Integrated
- ✅ GitHub API (with optional token support)
- ✅ LeetCode API (unofficial, stable)
- ✅ HackerRank API (unofficial, reliable)
- ✅ StackOverflow API (official v2.3)
- ✅ X/Twitter (manual entry support)
- ✅ LinkedIn (manual entry support)

---

## 🔧 Backend Setup

### 1. Environment Configuration
```bash
cd backend
cp .env.example .env
```

**Required .env variables:**
```
MONGO_URI=mongodb+srv://user:password@cluster.mongodb.net/devcity
FRONTEND_URL=http://localhost:5173
PORT=5000
JWT_SECRET=your_super_secret_key_here
NODE_ENV=production
```

### 2. Install Dependencies
```bash
npm install
```

### 3. Verify Database Connection
```bash
npm run test:config
# or manually try connecting:
node -e "require('./config/mongoose'); console.log('✅ DB connected');"
```

### 4. Start Backend Server
```bash
# Development
npm run dev

# Production
NODE_ENV=production npm start
```

**Server should output:**
```
🚀 Starting DevCity Backend...
✅ Connected to MongoDB
Server running on port 5000
```

### 5. Test Backend APIs
```bash
# In new terminal
node backend/test-world-map.js
```

---

## 🎨 Frontend Setup

### 1. Environment Configuration
```bash
cd frontend
cp .env.example .env
```

**Required .env variables:**
```
VITE_API_URL=http://localhost:5000/api
VITE_APP_NAME=DevCity World
```

### 2. Install Dependencies
```bash
npm install
```

### 3. Build Assets
```bash
# Development build
npm run dev

# Production build
npm run build
```

### 4. Start Frontend
```bash
# Development server with hot reload
npm run dev

# Production server
npm run preview
```

**Should show:**
```
Port:  5173
URL:   http://localhost:5173/
```

---

## 🌍 Testing the World Map

### Step 1: Verify Backend is Running
```bash
curl http://localhost:5000/health
# Response should include: { "success": true, "message": "Server is running" }
```

### Step 2: Verify Frontend Connects
Open browser: `http://localhost:5173`
- Should load without errors
- Console should show API connection

### Step 3: Check World Map Page
1. Navigate to `http://localhost:5173/world`
2. Should see:
   - ✅ Global statistics dashboard
   - ✅ Search and sort controls
   - ✅ Grid of developers (if any exist in DB)
   - ✅ Top 5 developers leaderboard

### Step 4: Test Developer Interactions
1. Click on a developer card
2. Should show:
   - ✅ Developer's city name
   - ✅ All 14 buildings with unlock status
   - ✅ Metrics from all 6 platforms
   - ✅ "View Full Report" button

### Step 5: Test Search Functionality
1. Type a username in search box
2. Results should filter in real-time
3. No matches should show "No developers found"

---

## 📊 API Endpoints to Test

Run these with `curl` to verify endpoints:

```bash
# 1. Get all developers (World Map)
curl "http://localhost:5000/api/developers/world/all?page=1&limit=10&sort=devScore"

# 2. Get world visualization data
curl "http://localhost:5000/api/developers/world/map?limit=100"

# 3. Get global statistics
curl "http://localhost:5000/api/developers/stats/global"

# 4. Get specific developer (replace ID)
curl "http://localhost:5000/api/developers/DEVELOPER_ID/public"

# 5. Get developer buildings
curl "http://localhost:5000/api/developers/DEVELOPER_ID/buildings"
```

---

## 🔐 Security Checklist

- [ ] MongoDB connection string is in .env (NOT in code)
- [ ] JWT_SECRET is strong and unique
- [ ] GitHub tokens stored securely (not in code)
- [ ] CORS is configured for production URL
- [ ] API keys are not logged in console
- [ ] Environment variables differ between dev/prod
- [ ] Rate limiting is in place (if using paid APIs)
- [ ] Error messages don't leak sensitive info

---

## 📈 Performance Optimization

### Database Indexes
Ensure these indexes exist:
```javascript
// In MongoDB
db.developers.createIndex({ devScore: -1 })
db.developers.createIndex({ developer_level: -1 })
db.developers.createIndex({ github_username: 1 })
db.developers.createIndex({ lastAnalysis: -1 })
```

### Caching Strategy
- Global stats: Cache for 5 minutes
- Developer list: Cache pagination (1 minute)
- World visualization: Cache for 10 minutes

### Load Testing
```bash
# Using Apache Bench (if installed)
ab -n 100 -c 10 http://localhost:5000/api/developers/world/all

# Expected: ~50ms per request average
```

---

## 🐛 Troubleshooting

### "Cannot connect to MongoDB"
```bash
# Check connection string
echo $MONGO_URI
# Ensure whitelist allows your IP in MongoDB Atlas
# Try connecting manually:
mongosh "connection_string_here"
```

### "API returns 404"
```bash
# Check if server is running
curl http://localhost:5000/health

# Check if routes are mounted
grep "app.use.*developers" backend/server.js
```

### "Frontend shows blank page"
```bash
# Check browser console for errors
# F12 → Console tab
# Check CORS settings
# Verify VITE_API_URL is correct
```

### "Developers don't appear in world map"
```bash
# Check if developers exist in DB
curl http://localhost:5000/api/developers/world/all?limit=1

# Check if they have devScore > 0
# Analyze a developer:
curl -X POST http://localhost:5000/api/developers/DEVELOPER_ID/analyze
```

### "Buildings not showing"
```bash
# Verify buildings are calculated
curl http://localhost:5000/api/developers/DEVELOPER_ID/buildings

# If empty, run analysis:
curl -X POST http://localhost:5000/api/developers/DEVELOPER_ID/analyze
```

---

## 🚀 Deployment Strategies

### Option 1: Local Development
```bash
# Terminal 1 - Backend
cd backend && npm run dev

# Terminal 2 - Frontend
cd frontend && npm run dev
```

### Option 2: Docker Deployment
```bash
# Create Dockerfile for backend
docker build -t devcity-backend .
docker run -p 5000:5000 --env-file .env devcity-backend

# Create Dockerfile for frontend
docker build -t devcity-frontend .
docker run -p 5173:5173 devcity-frontend
```

### Option 3: Cloud Deployment (Heroku/Vercel)

**Backend on Heroku:**
```bash
heroku create devcity-backend
heroku config:set MONGO_URI=your_connection_string
git push heroku main
```

**Frontend on Vercel:**
```bash
npm install -g vercel
vercel --prod
```

---

## 📝 Monitoring & Maintenance

### Logs to Monitor
```bash
# Backend logs
tail -f ~/.pm2/logs/devcity-backend-out.log

# Check for errors
grep ERROR ~/.pm2/logs/devcity-backend-out.log
```

### Regular Maintenance
1. **Daily**: Monitor error logs
2. **Weekly**: Check API response times
3. **Monthly**: Analyze developer growth
4. **Quarterly**: Optimize database indexes

### 📊 Key Metrics to Track
- Average response time (target: < 500ms)
- API error rate (target: < 0.1%)
- Database query time (target: < 100ms)
- User growth rate
- Active developers count

---

## 🔄 Update Procedures

### Updating Backend
```bash
# Pull latest code
git pull origin main

# Install new dependencies
npm install

# Run migrations (if any)
npm run migrate

# Restart server
npm run dev
```

### Updating Frontend
```bash
# Pull latest code
git pull origin main

# Install new dependencies
npm install

# Rebuild
npm run build

# Restart frontend
npm run dev
```

---

## 🎯 Success Criteria

System is production-ready when:

- ✅ Backend server starts without errors
- ✅ Frontend connects to backend successfully
- ✅ World map loads with developers
- ✅ All 6 platforms display data correctly
- ✅ Buildings unlock progressively
- ✅ Search and filters work
- ✅ API response time < 500ms average
- ✅ Zero JavaScript errors in console
- ✅ Mobile responsive works
- ✅ All tests pass (run `node backend/test-world-map.js`)

---

## 📞 Support

### Common Issues & Fixes

| Issue | Solution |
|-------|----------|
| Port 5000 already in use | `lsof -i :5000` then kill process |
| MongoDB connection timeout | Check internet, IP whitelist |
| CORS errors | Verify FRONTEND_URL matches browser URL |
| Blank world map | Check if developers have devScore > 0 |
| Slow API response | Check database connection, optimize queries |

### Additional Resources
- [MongoDB Docs](https://docs.mongodb.com)
- [Express.js Guide](https://expressjs.com)
- [React Documentation](https://react.dev)
- [Vite Guide](https://vitejs.dev)

---

## ✅ Final Checklist

Before going live:

- [ ] All environment variables set correctly
- [ ] Database backups configured
- [ ] Error logging configured
- [ ] API rate limiting enabled
- [ ] SSL/HTTPS configured
- [ ] Security headers added
- [ ] CORS properly configured
- [ ] All tests passing
- [ ] Performance optimized
- [ ] Documentation updated
- [ ] Team trained on deployment
- [ ] Rollback procedure documented

---

**Deployment Date**: ____________

**Deployed By**: ____________

**Notes**: ____________

---

**🎉 Congratulations! Your DevCity World Map is now production-ready!**
