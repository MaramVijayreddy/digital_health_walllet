# Digital Health Wallet

A comprehensive digital health wallet application that allows users to store, manage, and share their medical reports and vitals. Built with ReactJS frontend, Node.js/Express backend, and SQLite database.

## 🎯 Features

- **User Management**: Secure registration and authentication with JWT
- **Medical Reports**: Upload, view, filter, and download medical reports (PDF/Images)
- **WhatsApp Upload**: Upload reports directly via WhatsApp (Twilio/Meta Business API)
- **Vitals Tracking**: Record and track health vitals over time with interactive charts
- **Report Sharing**: Share reports with doctors, family members, and friends with controlled access
- **Advanced Filtering**: Filter reports and vitals by date, type, and other criteria
- **Dashboard**: Overview of all health data with quick access to recent reports

## 🛠️ Technology Stack

- **Frontend**: ReactJS, React Router, Axios, Recharts
- **Backend**: Node.js, Express.js
- **Database**: SQLite
- **Authentication**: JWT (JSON Web Tokens)
- **File Storage**: Local file system (configurable for cloud storage)

## 📐 System Architecture

```
┌─────────────────────────────────────────────────────────────┐
│                        CLIENT LAYER                          │
│  ┌──────────────┐  ┌──────────────┐  ┌──────────────┐     │
│  │   ReactJS    │  │   ReactJS    │  │   ReactJS    │     │
│  │  Dashboard   │  │   Reports    │  │   Vitals     │     │
│  └──────────────┘  └──────────────┘  └──────────────┘     │
│                                                              │
│  ┌──────────────┐  ┌──────────────┐  ┌──────────────┐     │
│  │   ReactJS    │  │   ReactJS    │  │   ReactJS    │     │
│  │   Sharing    │  │  Login/Reg   │  │   Charts     │     │
│  └──────────────┘  └──────────────┘  └──────────────┘     │
└───────────────────────┬────────────────────────────────────┘
                        │ HTTP/REST API
                        │
┌───────────────────────▼────────────────────────────────────┐
│                    BACKEND LAYER                            │
│  ┌──────────────────────────────────────────────────┐      │
│  │           Express.js Server                      │      │
│  │  ┌──────────┐  ┌──────────┐  ┌──────────┐      │      │
│  │  │   Auth   │  │  Reports │  │  Vitals  │      │      │
│  │  │ Routes   │  │  Routes  │  │  Routes  │      │      │
│  │  └────┬─────┘  └────┬─────┘  └────┬─────┘      │      │
│  │       │             │              │             │      │
│  │  ┌────▼─────────────▼──────────────▼─────┐      │      │
│  │  │         Controllers Layer              │      │      │
│  │  │  - Authentication Logic                │      │      │
│  │  │  - Report Management                   │      │      │
│  │  │  - Vitals Management                   │      │      │
│  │  │  - Access Control                      │      │      │
│  │  └────────────────────────────────────────┘      │      │
│  │                                                   │      │
│  │  ┌────────────────────────────────────────┐      │      │
│  │  │         Middleware                     │      │      │
│  │  │  - JWT Authentication                  │      │      │
│  │  │  - File Upload (Multer)                │      │      │
│  │  └────────────────────────────────────────┘      │      │
│  └───────────────────────┬───────────────────────────┘      │
│                          │                                  │
└──────────────────────────┼──────────────────────────────────┘
                           │
        ┌──────────────────┼──────────────────┐
        │                  │                  │
┌───────▼──────┐  ┌────────▼────────┐  ┌─────▼─────┐
│   SQLite     │  │   File Storage  │  │  JWT      │
│  Database    │  │   (uploads/)    │  │  Tokens   │
│              │  │                 │  │           │
│  - users     │  │  - PDF files    │  │  - Auth   │
│  - reports   │  │  - Images       │  │  - Secure │
│  - vitals    │  │                 │  │           │
│  - shared_   │  │                 │  │           │
│    access    │  │                 │  │           │
└──────────────┘  └─────────────────┘  └───────────┘
```

## 🗄️ Database Schema

### Users Table
```sql
CREATE TABLE users (
  id INTEGER PRIMARY KEY AUTOINCREMENT,
  email TEXT UNIQUE NOT NULL,
  password TEXT NOT NULL,
  name TEXT NOT NULL,
  phone TEXT,
  role TEXT DEFAULT 'owner',
  created_at DATETIME DEFAULT CURRENT_TIMESTAMP
);
```

### Reports Table
```sql
CREATE TABLE reports (
  id INTEGER PRIMARY KEY AUTOINCREMENT,
  user_id INTEGER NOT NULL,
  filename TEXT NOT NULL,
  original_filename TEXT NOT NULL,
  file_path TEXT NOT NULL,
  file_type TEXT NOT NULL,
  report_type TEXT NOT NULL,
  report_date DATE NOT NULL,
  vitals_data TEXT,
  notes TEXT,
  created_at DATETIME DEFAULT CURRENT_TIMESTAMP,
  FOREIGN KEY (user_id) REFERENCES users(id) ON DELETE CASCADE
);
```

### Vitals Table
```sql
CREATE TABLE vitals (
  id INTEGER PRIMARY KEY AUTOINCREMENT,
  user_id INTEGER NOT NULL,
  vital_type TEXT NOT NULL,
  value REAL NOT NULL,
  unit TEXT,
  recorded_at DATETIME NOT NULL,
  notes TEXT,
  created_at DATETIME DEFAULT CURRENT_TIMESTAMP,
  FOREIGN KEY (user_id) REFERENCES users(id) ON DELETE CASCADE
);
```

### Shared Access Table
```sql
CREATE TABLE shared_access (
  id INTEGER PRIMARY KEY AUTOINCREMENT,
  report_id INTEGER NOT NULL,
  owner_id INTEGER NOT NULL,
  shared_with_email TEXT NOT NULL,
  shared_with_name TEXT,
  permission TEXT DEFAULT 'read',
  shared_at DATETIME DEFAULT CURRENT_TIMESTAMP,
  expires_at DATETIME,
  FOREIGN KEY (report_id) REFERENCES reports(id) ON DELETE CASCADE,
  FOREIGN KEY (owner_id) REFERENCES users(id) ON DELETE CASCADE
);
```

## 🚀 Installation & Setup

### Prerequisites
- Node.js (v14 or higher)
- npm or yarn

### Backend Setup

1. Navigate to the backend directory:
```bash
cd backend
```

2. Install dependencies:
```bash
npm install
```

3. Create a `.env` file (copy from `.env.example` if provided):
```env
PORT=5000
JWT_SECRET=your-super-secret-jwt-key-change-this-in-production
NODE_ENV=development
UPLOAD_DIR=./uploads
```

4. Start the backend server:
```bash
npm start
# OR for development with auto-reload
npm run dev
```

The backend will run on `http://localhost:5000`

### Frontend Setup

1. Navigate to the frontend directory:
```bash
cd frontend
```

2. Install dependencies:
```bash
npm install
```

3. Start the development server:
```bash
npm start
```

The frontend will run on `http://localhost:3000`

### Quick Setup (Both)

From the root directory:
```bash
# Install all dependencies
npm run install-all

# Start backend (in one terminal)
npm start

# Start frontend (in another terminal)
npm run client
```

## 📡 API Endpoints

### Authentication
- `POST /api/auth/register` - Register a new user
- `POST /api/auth/login` - Login user
- `GET /api/auth/profile` - Get current user profile (Protected)

### Reports
- `POST /api/reports/upload` - Upload a medical report (Protected)
- `GET /api/reports` - Get all user's reports with filters (Protected)
- `GET /api/reports/shared` - Get reports shared with user (Protected)
- `GET /api/reports/:id` - Get report by ID (Protected)
- `GET /api/reports/:id/download` - Download report file (Protected)
- `DELETE /api/reports/:id` - Delete a report (Protected)

### Vitals
- `POST /api/vitals` - Add a vital record (Protected)
- `GET /api/vitals` - Get all vitals with filters (Protected)
- `GET /api/vitals/trends` - Get vital trends for charting (Protected)
- `DELETE /api/vitals/:id` - Delete a vital record (Protected)

### Access Control
- `POST /api/access/share` - Share a report with others (Protected)
- `GET /api/access/shared-list` - Get list of shared reports (Protected)
- `DELETE /api/access/:id` - Revoke access to a shared report (Protected)

### WhatsApp Integration
- `POST /api/whatsapp/webhook` - Webhook endpoint for receiving WhatsApp messages
- `GET /api/whatsapp/webhook` - Webhook verification (Meta Business API)
- `POST /api/whatsapp/link-phone` - Link phone number to user account (Protected)

## 🔐 Security Considerations

### Authentication & Authorization
- **JWT Tokens**: User authentication uses JSON Web Tokens with expiration (7 days)
- **Password Hashing**: Passwords are hashed using bcrypt with salt rounds (10)
- **Protected Routes**: All API endpoints (except login/register) require valid JWT token
- **Role-based Access**: Different access levels (owner, viewer) for future expansion

### Data Protection
- **SQL Injection Prevention**: Using parameterized queries in all database operations
- **File Upload Security**:
  - File type validation (only PDF and images allowed)
  - File size limits (10MB max)
  - Unique filename generation to prevent conflicts
  - Stored files are not directly accessible via URL without authentication

### Access Control
- **Report Ownership**: Users can only delete/modify their own reports
- **Shared Access**: Reports can be shared with specific email addresses
- **Read-only Sharing**: Shared users have read-only access
- **Expiration**: Optional expiration dates for shared access
- **CASCADE Deletes**: When a user/report is deleted, related records are automatically cleaned up

### Recommendations for Production
1. **Environment Variables**: Use strong, unique JWT_SECRET in production
2. **HTTPS**: Always use HTTPS in production to encrypt data in transit
3. **File Storage**: Consider cloud storage (AWS S3, Azure Blob) for scalability
4. **Rate Limiting**: Implement rate limiting on API endpoints
5. **Input Validation**: Add comprehensive input validation and sanitization
6. **Audit Logging**: Log all access and modification activities
7. **Backup Strategy**: Regular database backups
8. **Encryption**: Consider encrypting sensitive data at rest

## 🎨 Frontend Architecture

### Component Structure
```
src/
├── components/          # Reusable components
│   ├── Navbar.js       # Navigation bar
│   └── PrivateRoute.js # Route protection
├── context/            # React Context
│   └── AuthContext.js  # Authentication state management
├── pages/              # Page components
│   ├── Dashboard.js    # Main dashboard
│   ├── Login.js        # Login page
│   ├── Register.js     # Registration page
│   ├── Reports.js      # Reports management
│   ├── Vitals.js       # Vitals tracking
│   ├── ShareReport.js  # Report sharing
│   └── SharedReports.js # Shared reports view
└── App.js              # Main app component with routing
```

### State Management
- **React Context API**: Used for global authentication state
- **Local State**: Component-level state using React hooks (useState, useEffect)
- **API Calls**: Axios for HTTP requests with interceptors for auth tokens

## 🔧 Backend Architecture

### Project Structure
```
backend/
├── controllers/        # Business logic
│   ├── authController.js
│   ├── reportController.js
│   ├── vitalController.js
│   └── accessController.js
├── routes/            # API routes
│   ├── auth.js
│   ├── reports.js
│   ├── vitals.js
│   └── access.js
├── middleware/        # Middleware functions
│   └── auth.js        # JWT authentication
├── database/          # Database setup
│   └── initDb.js      # Database initialization
├── uploads/           # File storage directory
└── server.js          # Express server setup
```

### Business Logic Flow
1. **Request** → Express middleware (CORS, body parser)
2. **Authentication** → JWT verification middleware
3. **Route Handler** → Controller function
4. **Database** → SQLite queries
5. **Response** → JSON response to client

## 📊 Features in Detail

### Report Management
- Upload medical reports (PDF, JPG, PNG, GIF)
- Store metadata (type, date, vitals, notes)
- Filter by date range, report type, vital type
- Download original files
- Delete reports

### Vitals Tracking
- Record health vitals (BP, Sugar, Heart Rate, etc.)
- View trends over time with interactive charts
- Filter by date range and vital type
- Track units and notes for each reading

### Sharing & Access Control
- Share reports with specific email addresses
- Set optional expiration dates
- View all shared reports
- Revoke access at any time
- View reports shared with you

## 📱 WhatsApp Upload

The system supports uploading reports via WhatsApp! See [WHATSAPP_SETUP.md](WHATSAPP_SETUP.md) for detailed setup instructions.

**Quick Setup:**
1. Configure WhatsApp API credentials in `backend/.env`
2. Set up webhook URL in your WhatsApp provider dashboard
3. Link phone number to user account via `/api/whatsapp/link-phone`
4. Send medical reports via WhatsApp with optional metadata in caption

## 🚀 Future Enhancements

- Mobile app (React Native)
- Cloud file storage integration
- Email notifications for shared reports
- Advanced analytics and insights
- Multi-factor authentication
- Report templates and categories
- Export reports in various formats
- Integration with health devices

## 📝 License

MIT License

## 👥 Contributing

Contributions are welcome! Please feel free to submit a Pull Request.

