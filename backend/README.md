# MediPlate AI — Backend

Production-ready **FastAPI** backend for the MediPlate AI clinical nutrition and diet planner.

---

## Tech Stack

| Layer | Technology |
|---|---|
| Framework | FastAPI 0.111 |
| Database | MongoDB Atlas (async via Motor 3) |
| Auth | JWT (python-jose) + bcrypt (passlib) |
| Validation | Pydantic v2 |
| Server | Uvicorn |

---

## Project Structure

```
backend/
├── app/
│   ├── main.py              # FastAPI app, CORS, router registration, lifespan
│   ├── config/
│   │   └── settings.py      # Pydantic-settings — reads from .env
│   ├── database/
│   │   └── mongodb.py       # Motor client lifecycle + get_database()
│   ├── models/
│   │   ├── base.py          # MongoBaseModel with PyObjectId
│   │   ├── user.py
│   │   ├── report.py
│   │   ├── food.py
│   │   └── order.py
│   ├── schemas/
│   │   ├── auth.py          # Register / Login / Token / Profile schemas
│   │   ├── report.py
│   │   ├── food.py
│   │   ├── order.py
│   │   └── common.py        # Generic success / error / pagination
│   ├── routers/
│   │   ├── auth.py          # POST /auth/register  POST /auth/login  GET /auth/profile
│   │   ├── report.py        # POST /report/upload  GET /report/history
│   │   ├── food.py          # GET /foods  GET /restaurants
│   │   └── order.py         # POST /orders  GET /orders
│   ├── services/
│   │   ├── auth_service.py
│   │   ├── report_service.py
│   │   ├── food_service.py
│   │   └── order_service.py
│   ├── utils/
│   │   ├── jwt.py           # create / decode / verify tokens
│   │   ├── password.py      # hash_password / verify_password
│   │   └── pagination.py    # paginate() helper
│   └── dependencies/
│       └── auth.py          # get_db, get_current_user, require_role
├── requirements.txt
├── .env.example
└── README.md
```

---

## Quick Start

### 1. Create a virtual environment

```bash
cd backend
python -m venv .venv
# Windows
.venv\Scripts\activate
# macOS / Linux
source .venv/bin/activate
```

### 2. Install dependencies

```bash
pip install -r requirements.txt
```

### 3. Configure environment variables

```bash
copy .env.example .env   # Windows
# or
cp .env.example .env     # macOS / Linux
```

Edit `.env` and fill in:
- `MONGODB_URI` — your MongoDB Atlas connection string
- `SECRET_KEY` — generate with `python -c "import secrets; print(secrets.token_hex(32))"`

### 4. Run the development server

```bash
uvicorn app.main:app --reload --host 0.0.0.0 --port 8000
```

---

## API Endpoints

| Method | Path | Auth | Description |
|--------|------|------|-------------|
| `POST` | `/auth/register` | ❌ | Register a new user |
| `POST` | `/auth/login` | ❌ | Login and receive a JWT token |
| `GET` | `/auth/profile` | ✅ | Get the authenticated user's profile |
| `POST` | `/report/upload` | ✅ | Upload a medical/nutrition report |
| `GET` | `/report/history` | ✅ | Retrieve the user's report history |
| `GET` | `/foods` | ❌ | List foods in the nutrition catalogue |
| `GET` | `/restaurants` | ❌ | List available restaurants |
| `POST` | `/orders` | ✅ | Place a new food order |
| `GET` | `/orders` | ✅ | List the user's orders |
| `GET` | `/health` | ❌ | Health check endpoint |

---

## Interactive Documentation

Once the server is running:

- **Swagger UI** → [http://localhost:8000/docs](http://localhost:8000/docs)
- **ReDoc** → [http://localhost:8000/redoc](http://localhost:8000/redoc)

---

## MongoDB Atlas Setup

1. Create a free cluster at [https://cloud.mongodb.com](https://cloud.mongodb.com)
2. Whitelist your IP (or `0.0.0.0/0` for development)
3. Create a database user and copy the connection string into `.env`
4. The application will auto-create collections on first write

### Recommended Indexes

Run in MongoDB Atlas Shell or Compass:

```js
// Users — unique email
db.users.createIndex({ email: 1 }, { unique: true })

// Reports — user lookup
db.reports.createIndex({ user_id: 1, uploaded_at: -1 })

// Orders — user lookup
db.orders.createIndex({ user_id: 1, ordered_at: -1 })

// Foods — text search
db.foods.createIndex({ name: "text", category: "text" })
```

---

## Environment Variables Reference

| Variable | Default | Description |
|---|---|---|
| `MONGODB_URI` | — | MongoDB Atlas connection string |
| `DATABASE_NAME` | `mediplate_ai` | Target database name |
| `SECRET_KEY` | — | JWT signing secret (min 32 chars) |
| `ALGORITHM` | `HS256` | JWT algorithm |
| `ACCESS_TOKEN_EXPIRE_MINUTES` | `60` | Token validity in minutes |
| `DEBUG` | `False` | Enable debug mode |
| `ENVIRONMENT` | `development` | Runtime environment label |
| `ALLOWED_ORIGINS` | `["http://localhost:5173"]` | CORS allowed origins |

---

## Roadmap

- [ ] File storage integration (AWS S3 / Cloudinary)
- [ ] Email verification flow
- [ ] AI report analysis (CrewAI / LangChain)
- [ ] Meal plan generation
- [ ] Push notifications
- [ ] Admin dashboard APIs
