# MatchMeDuo — Developer Setup

## Prerequisites

- Node.js v22+
- npm
- MongoDB Atlas account (or local MongoDB)

## Project Structure

```
MatchMeDuo/
├── backend/   # Express + Socket.io API (port 3000)
└── frontend/  # React + Vite app (port 5173)
```

## 1. Clone the Repository

```bash
git clone <repo-url>
cd MatchMeDuo
```

## 2. Backend Setup

```bash
cd backend
npm install
```

Create a `.env` file in the `backend/` directory:

```env
PORT=3000
MONGODB_URI=<your_mongodb_connection_string>
CORS_ORIGIN=*
ACCESS_TOKEN_SECRET=<your_access_token_secret>
ACCESS_TOKEN_EXPIRY=1d
REFRESH_TOKEN_SECRET=<your_refresh_token_secret>
REFRESH_TOKEN_EXPIRY=31d
APP_EMAIL=<your_email>
APP_EMAIL_PASS=<your_email_app_password>
CLOUDINARY_CLOUD_NAME=<cloudinary_cloud_name>
CLOUDINARY_API_KEY=<cloudinary_api_key>
CLOUDINARY_API_SECRET=<cloudinary_api_secret>
TWILIO_SID=<twilio_account_sid>
TWILIO_AUTH_TOKEN=<twilio_auth_token>
TWILIO_PHONE_NUMBER=<twilio_phone_number>
RAZORPAY_KEY_ID=<razorpay_key_id>
RAZORPAY_KEY_SECRET=<razorpay_key_secret>
PAYPAL_CLIENT_ID=<paypal_client_id>
PAYPAL_CLIENT_SECRET=<paypal_client_secret>
FRONTEND_URL=http://localhost:5173
```

Start the backend:

```bash
# Development (with hot reload)
npm run dev

# Production
npm start
```

Backend runs at `http://localhost:3000`

## 3. Frontend Setup

```bash
cd frontend
npm install
```

Create a `.env` file in the `frontend/` directory:

```env
VITE_API_URL=http://localhost:3000
```

Start the frontend:

```bash
npm run dev
```

Frontend runs at `http://localhost:5173`

> API requests to `/api/*` are proxied to `http://localhost:3000` via Vite config.

## 4. External Services

| Service | Purpose | Docs |
|---|---|---|
| MongoDB Atlas | Database | https://www.mongodb.com/atlas |
| Cloudinary | File/image uploads | https://cloudinary.com |
| Twilio | SMS / phone verification | https://www.twilio.com |
| Razorpay | Payments (India) | https://razorpay.com |
| PayPal | Payments (International) | https://developer.paypal.com |
| Nodemailer | Email notifications | Uses Gmail App Password |

## 5. Available Scripts

### Backend
| Command | Description |
|---|---|
| `npm run dev` | Start with nodemon (hot reload) |
| `npm start` | Start in production mode |

### Frontend
| Command | Description |
|---|---|
| `npm run dev` | Start Vite dev server |
| `npm run build` | Build for production |
| `npm run lint` | Run ESLint |
| `npm run preview` | Preview production build |

## 6. Production Deployment (Manual)

Whenever you make frontend changes, run the build command — it **automatically outputs directly into `backend/client/`**, no manual copy needed.

```bash
cd frontend

# using npm
npm run build

# or using bun
bun run build
```

The Vite build is configured with `--outDir ../backend/client --emptyOutDir`, so the compiled frontend lands straight into the backend's static files folder.

After building, commit **both** `frontend/` and `backend/client/` and push to your branch:

```bash
# from the repo root
git add frontend/ backend/client/
git commit -m "build: update production frontend build"
git push origin <your-branch-name>
```

> The backend serves the `client/` folder as static files, so a single `npm start` inside `backend/` serves the full app.

## 7. CI/CD

GitHub Actions pipeline (`.github/workflows/ci.yml`) runs on push/PR to `main`:
- Builds the frontend
- Installs and starts the backend to verify it runs
