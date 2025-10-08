## ATM Simulator (React + Node + MySQL)

### Backend
1. Create `.env` in `backend/`:
```
PORT=4000
JWT_SECRET=supersecretjwtkey
MYSQL_HOST=localhost
MYSQL_USER=root
MYSQL_PASSWORD=
MYSQL_DATABASE=atm_db
```
2. Install deps & run migrations/seed:
```
cd backend
npm install
npm run migrate
npm run seed
npm run start
```

### Database (MySQL)
You can alternatively import `database.sql` into your MySQL server.

### Frontend
1. Create `.env` in `frontend/`:
```
VITE_API_URL=http://localhost:4000/api
```
2. Install deps & run dev server:
```
cd ../frontend
npm install
npm run dev
```

### Test Credentials
- Card: `1234567890`
- PIN: `1234`

### Features
- Login via card + PIN with JWT session
- View balance, deposit, withdraw (with sufficient funds check)
- View last 10 transactions
- Tailwind UI with loading/error states

