# 🧪 TESTING GUIDE - Verify Everything Works

## Pre-Test Checklist

- [ ] MongoDB is running
- [ ] Backend code checked (`node -c` syntax verified)
- [ ] No uncommitted changes conflicting
- [ ] Port 5000 is available
- [ ] Port 5173 is available

---

## Test 1: Start Backend ✅

```bash
cd backend
npm install  # if needed
npm start
```

**Expected Output:**
```
✅ MongoDB connected
🚀 Server running on http://localhost:5000
```

**If fails:**
- Check MongoDB is running
- Check MONGODB_URI in .env
- Check port 5000 not in use

---

## Test 2: Start Frontend ✅

```bash
cd frontend
npm install  # if needed
npm run dev
```

**Expected Output:**
```
VITE v4.x.x ready in xxx ms
➜ Local: http://localhost:5173
```

**If fails:**
- Check port 5173 not in use
- Check backend is running

---

## Test 3: Register Account ✅

1. Open http://localhost:5173
2. Click "Register"
3. Enter:
   - Email: `test@example.com`
   - Password: `Test123!`
4. Click "Sign Up"

**Expected:**
- ✅ Account created
- ✅ Logged in automatically
- ✅ Redirected to dashboard

**If fails:**
- Check backend is running
- Check browser console for errors
- Check MongoDB connection

---

## Test 4: Link GitHub Username ✅

1. Click "Link Developer Profile"
2. Enter GitHub username: `torvalds`
3. Click "Link GitHub"

**Expected:**
- ✅ "Successfully linked" message
- ✅ Followers, repos, stars appear
- ✅ No errors in console

**If fails:**
- Check GitHub username spelling
- Check GitHub user exists and is public

---

## Test 5: Analyze Developer (CRITICAL) ✅

1. Click "Analyze Developer"
2. Wait 2-3 seconds...

**Expected Output in Backend Logs:**
```
🔥 Using LOCAL ANALYTICS (GitHub + LeetCode APIs)

📊 Starting LOCAL analytics for test@example.com...

🐙 Fetching GitHub data for torvalds...
✅ GitHub points: 691.5
   - Base: 365 (repos) + 212 (followers) + 112 (stars)
   - Commits bonus: +150 ⭐
   - Open Source PRs bonus: +200 🚀
   - Language diversity: +40 💻
   - Quality score: +37 🏆

🎯 Fetching LeetCode data for daxcg...
✅ LeetCode points: 1000 (easy: 100, medium: 50, hard: 10)

🏆 Quality Score: 85/100
📈 Developer Level: Legendary

🏙️ CITY STATS:
   City Level: Tech Metropolis
   Population: 250,000
   Prosperity: 95%
```

**Expected Frontend Response:**
```json
{
  "success": true,
  "developer": {
    "devScore": 3500,
    "developer_level": "Legendary",
    "quality_score": 85,
    "cityLevel": "Tech Metropolis",
    "prosperity": 95,
    "population": 250000,
    "buildings": { 8 buildings with levels },
    "metrics": { github, leetcode data },
    "analytics_engine": "LOCAL"
  }
}
```

**If fails with undefined errors:**
- Check backend logs for error details
- All should be fixed now
- Report if still seeing errors

---

## Test 6: View City ✅

1. After analysis completes
2. 3D city viewer should appear
3. Buildings should be visible
4. Level up animation plays

**Expected:**
- ✅ City renders
- ✅ Buildings glow
- ✅ Confetti effect
- ✅ Statistics display

**If fails:**
- Check browser console
- Check Three.js loaded
- Try refresh page

---

## Test 7: Link LeetCode (Optional) ✅

1. Go back to edit profile
2. Add LeetCode username: `lee`
3. Re-analyze

**Expected:**
- ✅ GitHub data + LeetCode data combined
- ✅ Higher total devScore
- ✅ Shows problem counts

---

## Test 8: View Leaderboard 🏆 (NEW)

### Terminal Test
```bash
# Get top 50 developers
curl http://localhost:5000/api/leaderboard?limit=50

# Should return:
{
  "success": true,
  "leaderboard": [
    {
      "rank": 1,
      "badge": "🥇 #1 Rank - Legendary Coder",
      "devScore": 3500,
      "developer_level": "Legendary",
      "quality_score": 85,
      ...
    }
  ],
  "pagination": { ... }
}
```

### Browser Test
```bash
# Open in browser
http://localhost:5000/api/leaderboard
```

**Expected:**
- ✅ JSON response with leaderboard
- ✅ Your analyzed developer shows up
- ✅ Rank is calculated correctly
- ✅ Badge is assigned

---

## Test 9: Get Your Rank ✅

```bash
# You need auth token first
# After login, look for token in response
# Then:

curl -H "Authorization: Bearer YOUR_TOKEN" \
  http://localhost:5000/api/leaderboard/my-rank

# Should return:
{
  "success": true,
  "developer": {
    "username": "test_dev",
    "devScore": 3500,
    "developer_level": "Legendary"
  },
  "rank": {
    "rank": 1,
    "totalDevelopers": 1,
    "percentile": 100,
    "badge": "🥇 #1 Rank - Legendary Coder",
    "inTopPercent": true
  }
}
```

---

## Test 10: Search Leaderboard 🔍

```bash
curl http://localhost:5000/api/leaderboard/search?q=torvalds

# Should return:
{
  "success": true,
  "query": "torvalds",
  "results": [
    {
      "username": "your_username",
      "devScore": 3500,
      "developer_level": "Legendary",
      "rank": 1,
      "percentile": 100,
      ...
    }
  ]
}
```

---

## Test 11: Category Leaderboards 📊

```bash
# By quality score
curl "http://localhost:5000/api/leaderboard/category?category=quality&limit=10"

# By activity (recently analyzed)
curl "http://localhost:5000/api/leaderboard/category?category=active&limit=10"

# By city level
curl "http://localhost:5000/api/leaderboard/category?category=city_level&limit=10"

# By open source contributions
curl "http://localhost:5000/api/leaderboard/category?category=contributors&limit=10"
```

**Expected:**
- ✅ Different developers based on category
- ✅ Sorted correctly
- ✅ No errors

---

## Test 12: Trending Developers 📈

```bash
curl http://localhost:5000/api/leaderboard/trending?days=7&limit=10

# Should return:
{
  "period": "Last 7 days",
  "developers": [
    {
      "rank": 1,
      "trend": "📈 Rising",
      ...
    }
  ]
}
```

---

## Test 13: Statistics 📈

```bash
curl http://localhost:5000/api/leaderboard/stats

# Should return:
{
  "success": true,
  "stats": {
    "total_developers": 1,
    "top_500": 1,
    "avg_score_top_500": 3500,
    "max_score": 3500,
    "min_score_top_500": 3500,
    "score_range": 0
  }
}
```

---

## Error Scenarios (Should NOT happen)

### ❌ "Cannot read properties of undefined"
- ✅ FIXED - All values have defaults now

### ❌ "Cannot read properties of undefined (reading 'toLocaleString')"
- ✅ FIXED - buildingData now returns proper object

### ❌ "Cannot read properties of undefined (reading 'github')"
- ✅ FIXED - Metrics properly structured

### ❌ "LeetCode API failed"
- ✅ FIXED - Multiple fallback APIs

### ❌ Empty response from n8n
- ✅ NOT USING N8N anymore - Using local analytics

---

## Debugging If Issues

### Check Backend Logs
```bash
# Look for these indicators:
✅ "MongoDB connected"     → Database OK
✅ "Using LOCAL ANALYTICS" → Analytics engine OK
✅ "GitHub points:"        → GitHub data fetched
✅ "LeetCode points:"      → LeetCode data fetched
✅ "CITY STATS:"           → Building calculation OK

❌ Any error? → Check the specific error message
```

### Check Browser Console
```javascript
// Should see leaderboard data
// No 404 errors
// No CORS errors
// No undefined references
```

### Check Network Tab
- `/api/leaderboard` → Should return 200 OK
- Response contains valid JSON
- No empty responses

---

## Success Indicators ✅

**All of these should work:**

1. ✅ Backend starts without errors
2. ✅ Frontend starts and loads
3. ✅ Can register account
4. ✅ Can link GitHub profile
5. ✅ Analysis completes in 2-3 seconds
6. ✅ City renders with buildings
7. ✅ Leaderboard returns data
8. ✅ Rank is calculated
9. ✅ Search works
10. ✅ All categories load
11. ✅ Trending shows developers
12. ✅ Stats return numbers
13. ✅ No errors in console
14. ✅ No undefined values
15. ✅ Database saves data

---

## If Something Fails

1. **Check backend logs first** - Error message will be there
2. **Verify all syntax** - Run `node -c` on the file
3. **Check console errors** - Browser dev tools
4. **Restart backend** - `npm start` in backend folder
5. **Clear cache** - Hard refresh in browser (Ctrl+Shift+R)
6. **Check MongoDB** - Is it running?

---

## Performance Expectations

| Operation | Time | Status |
|-----------|------|--------|
| Register | < 1s | Fast ✅ |
| Link Profile | < 1s | Fast ✅ |
| Analyze | 2-3s | Good ✅ |
| Leaderboard | < 1s | Fast ✅ |
| Search | < 500ms | Fast ✅ |
| Your Rank | < 100ms | Very Fast ✅ |

---

## You're Done! 🎉

If all tests pass:
- ✅ System is production-ready
- ✅ No errors
- ✅ All features working
- ✅ Next level analytics complete
- ✅ Leaderboard system live

**Go build cities and climb the leaderboard!** 🚀
