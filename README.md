# Personal CPI Tracker

Track your personal spending and compare it to official CPI inflation data.

## 🚀 Quick Start with Docker

### 1. Setup Database (One-Time)

Import the database schema into your Supabase project:

1. Go to your [Supabase Dashboard](https://supabase.com/dashboard)
2. Navigate to **SQL Editor**
3. Copy and paste the contents of `sql/init.sql`
4. Click **Run**

### 2. Configure Environment

Create/update `personal-cpi-backend/.env`:

```env
SUPABASE_URL=https://your-project.supabase.co
SUPABASE_KEY=your_anon_key
AWS_ACCESS_KEY_ID=your_aws_key
AWS_SECRET_ACCESS_KEY=your_aws_secret
AWS_REGION=us-east-1
S3_BUCKET_NAME=your-bucket-name
BLS_API_KEY=your_bls_api_key
```

### 3. Build and Run

```bash
# Start both frontend and backend
docker-compose up --build

# Or run in background (detached mode)
docker-compose up -d --build
```

**Access the app:**
- Frontend: http://localhost:3000
- Backend API: http://localhost:8080

### 4. Stop the Application

```bash
# Stop containers
docker-compose down

# Stop and remove volumes
docker-compose down -v
```

## 📊 Checking Status

### View running containers
```bash
docker-compose ps
```

### View logs
```bash
# All services
docker-compose logs -f

# Specific service
docker-compose logs -f backend
docker-compose logs -f frontend
```

### Check backend health
```bash
curl http://localhost:8080/actuator/health
```

## 🛠️ Development (Without Docker)

### Backend
```bash
cd personal-cpi-backend
./gradlew bootRun
```

### Frontend
```bash
cd personal-cpi-frontend
npm install
npm run dev
```

## 📁 Project Structure

```
receipt-tracker/
├── docker-compose.yml              # Orchestrates both services
├── sql/
│   └── init.sql                    # Database schema (run in Supabase)
├── personal-cpi-backend/           # Java Spring Boot API
│   ├── Dockerfile
│   ├── .env                        # Backend configuration
│   └── src/
└── personal-cpi-frontend/          # React + Vite UI
    ├── Dockerfile
    ├── nginx.conf
    └── src/
```

## 🐛 Troubleshooting

### Port already in use
```bash
# Stop any existing containers
docker-compose down

# Check what's using the port (Windows)
netstat -ano | findstr :8080
```

### Backend can't connect to Supabase
- Verify `personal-cpi-backend/.env` has correct credentials
- Ensure no spaces around `=` in .env file
- Check Supabase project is active

### Frontend shows blank page
```bash
# Check backend is running
docker-compose ps

# View frontend logs
docker-compose logs frontend
```

### Clean rebuild (fixes most issues)
```bash
docker-compose down
docker-compose up --build
```

## 🏗️ Building Individual Services

```bash
# Backend only
docker build -t personal-cpi-backend ./personal-cpi-backend
docker run -p 8080:8080 --env-file ./personal-cpi-backend/.env personal-cpi-backend

# Frontend only
docker build -t personal-cpi-frontend ./personal-cpi-frontend
docker run -p 3000:80 personal-cpi-frontend
```

## 📚 Additional Resources

- `DOCKER.md` - Detailed Docker documentation and architecture
- `sql/README.md` - Database schema documentation
- `personal-cpi-backend/README.md` - Backend API endpoints
- `personal-cpi-frontend/README.md` - Frontend development guide
