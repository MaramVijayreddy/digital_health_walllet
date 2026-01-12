# Setup Guide

## Prerequisites

- Node.js (v14 or higher)
- npm or yarn

## Quick Start

### 1. Install Dependencies

#### Option A: Install All at Once
```bash
npm run install-all
```

#### Option B: Install Separately

**Backend:**
```bash
cd backend
npm install
cd ..
```

**Frontend:**
```bash
cd frontend
npm install
cd ..
```

### 2. Configure Backend

Create a `.env` file in the `backend` directory:

```env
PORT=5000
JWT_SECRET=your-super-secret-jwt-key-change-this-in-production
NODE_ENV=development
UPLOAD_DIR=./uploads
```

**Important**: Change `JWT_SECRET` to a strong, random string in production!

### 3. Start the Application

#### Start Backend Server

```bash
# From root directory
npm start

# OR from backend directory
cd backend
npm start

# For development with auto-reload
cd backend
npm run dev
```

The backend will run on `http://localhost:5000`

#### Start Frontend Server

```bash
# From root directory
npm run client

# OR from frontend directory
cd frontend
npm start
```

The frontend will run on `http://localhost:3000`

### 4. Access the Application

1. Open your browser and go to `http://localhost:3000`
2. Register a new account or login
3. Start uploading your medical reports and tracking vitals!

## Database Initialization

The database is automatically initialized when the backend server starts for the first time. The SQLite database file (`health_wallet.db`) will be created in the `backend` directory.

## File Storage

Uploaded files are stored in the `backend/uploads/` directory. This directory is automatically created when the server starts.

## Troubleshooting

### Port Already in Use

If port 5000 or 3000 is already in use:

1. **Backend**: Change `PORT` in `backend/.env`
2. **Frontend**: Create a `.env` file in `frontend` with:
   ```
   PORT=3001
   ```

### Database Errors

If you encounter database errors:

1. Delete the `backend/health_wallet.db` file
2. Restart the server (database will be recreated)

### Module Not Found Errors

Make sure you've installed all dependencies:

```bash
npm run install-all
```

### CORS Errors

The backend is configured to allow requests from `http://localhost:3000`. If you're using a different port, update the CORS configuration in `backend/server.js`.

## Development Tips

1. **Backend Auto-reload**: Use `npm run dev` in the backend directory for automatic server restart on file changes
2. **Database Browser**: Use SQLite Browser or similar tools to view the database
3. **API Testing**: Use Postman or similar tools to test API endpoints
4. **Frontend DevTools**: Use React DevTools browser extension for debugging

## Production Deployment

For production deployment:

1. Set `NODE_ENV=production` in backend `.env`
2. Use a strong, random `JWT_SECRET`
3. Configure HTTPS
4. Use a production database (PostgreSQL recommended)
5. Use cloud storage for files (AWS S3, Azure Blob Storage)
6. Build the frontend: `cd frontend && npm run build`
7. Serve the build folder through a web server (nginx, Apache)

