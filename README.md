# MERN Auth - Ready to run (Scaffold)

This scaffold contains a minimal but functional MERN (MongoDB, Express, React, Node) authentication system with:
- Signup (full name, email, password, phone, profile image upload, country/state/city, dob, interests)
- Login with email or phone
- Terms & Conditions required at signup
- Google & LinkedIn OAuth (passport) flow (requires OAuth credentials)
- Forgot password using OTP (sent via email) and reset flow
- Change password for logged-in users (validates current password)
- JWT-protected routes

## How to run

### Backend
1. cd backend
2. cp .env.example .env  (edit `.env` with your values: MONGO_URI, JWT_SECRET, SMTP config, OAuth client IDs/secrets)
3. npm install
4. npm run dev

### Frontend
1. cd frontend
2. npm install
3. npm start

### Notes
- If you don't have MongoDB locally, use MongoDB Atlas and paste the connection URL into MONGO_URI.
- If SMTP is not configured, OTP codes will print to the backend console for testing.
- Profile images are stored in `backend/uploads` and served statically.
