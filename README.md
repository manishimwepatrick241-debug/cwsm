# Car Washing Sales Management System (CWSMS)

## Project folders

- `backend-project` - Node.js + Express + MySQL API
- `frontend-project` - React + Tailwind CSS client
- `cwsms.sql` - MySQL database and table creation script

## Setup

1. Create database and tables:
   - Open MySQL and run:
     - `cwsms.sql`
2. Configure backend environment:
   - In `backend-project`, copy `.env.example` to `.env`
   - Update DB values if needed
3. Install dependencies:
   - `cd backend-project && npm install`
   - `cd ../frontend-project && npm install`
4. Run backend:
   - `cd backend-project`
   - `npm start`
5. Run frontend:
   - `cd frontend-project`
   - `npm run dev`
6. Open browser:
   - `http://localhost:5173`

## Authentication

- The API now uses JWT authentication.
- A default admin account is created from `cwsms.sql`:
  - Username: `admin`
  - Password: `admin123`
- You can also register new users from the login page.
