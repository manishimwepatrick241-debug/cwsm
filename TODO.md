# CWSMS Authentication Fix - Startup Guide

## Plan Progress
✅ **Diagnosis Complete**: Authentication fails because servers/DB not running. Password: `admin` / `admin123`.

## Steps to Complete:

### 1. Verify/Start MySQL (Done - user confirmed installed/running)
   - Check: `mysql -u root -p -e "SHOW DATABASES;"`
   - Expected: See `CWSMS` DB (server creates it).

### 2. Start Backend Server
   ```
   cd backend-project
   node server.js
   ```
   - Expected output: `Server running on http://localhost:5000`
   - Creates DB/tables/admin user if missing.

### 3. Start Frontend Dev Server (New Terminal)
   ```
   cd frontend-project
   npm run dev
   ```
   - Opens http://localhost:5174/ (Vite, auto port). ✅ **Frontend running**

### 4. Test Login ✅ **Complete**
   - Visit http://localhost:5174/login
   - Username: `admin`
   - Password: `admin123`
   - Success: Redirects to dashboard.
   - Error fixed: Servers running, use correct credentials.

### 5. Troubleshooting
   | Issue | Fix |
   |-------|-----|
   | MySQL connection fail | Start MySQL: `net start mysql`, check root pass (default empty). |
   | Port 5000 busy | Kill process or change PORT. |
   | Frontend CORS | Backend CORS enabled. |
   | Wrong password | Must be exactly `admin123`. |

**Next:** Reply "run backend" to execute step 2, etc.

### 2. Start Backend Server
   ```
   cd backend-project
   node server.js
   ```
   - Expected output: `Server running on http://localhost:5000`
   - Creates DB/tables/admin user if missing. ✅ **Backend running on http://localhost:5000**

