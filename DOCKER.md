# MERN ThinkBoard - Production Docker Setup

## 🚀 Production Features

This Docker setup includes production-ready features:
- ✅ Multi-stage builds for optimized images
- ✅ Non-root user execution
- ✅ Health checks for all services
- ✅ Resource limits (CPU/Memory)
- ✅ Security hardening (no-new-privileges, read-only filesystems)
- ✅ Production-only dependencies
- ✅ Environment variable configuration
- ✅ Proper signal handling with dumb-init
- ✅ Internal MongoDB (not exposed externally)

## 📋 Prerequisites

- Docker Engine 20.10+
- Docker Compose 2.0+
- `.env` file with production credentials

## 🔐 Initial Setup

1. **Create .env file from template:**
```bash
cp .env.example .env
```

2. **Edit .env with secure credentials:**
```bash
# Use a text editor or:
notepad .env  # Windows
nano .env     # Linux/Mac
```

3. **CRITICAL: Update these values:**
   - `MONGO_INITDB_ROOT_PASSWORD` - Strong password (min 16 chars)
   - `MONGODB_URI` - Update with your password
   - `UPSTASH_REDIS_REST_URL` - Your Upstash Redis URL
   - `UPSTASH_REDIS_REST_TOKEN` - Your Upstash token

## 🏃 Running the Application

### Production Mode

Start all services:
```bash
docker-compose up -d --build
```

Check service health:
```bash
docker-compose ps
```

View logs:
```bash
docker-compose logs -f
```

### Stop Services

Stop all services:
```bash
docker-compose down
```

Stop and remove all data (⚠️ destroys database):
```bash
docker-compose down -v
```

## 🌐 Accessing the Application

After services are healthy (30-40 seconds):

- **Frontend**: http://localhost
- **Backend API**: http://localhost:5000
- **MongoDB**: Internal only (not exposed)

## 📊 Services Overview

### 1. MongoDB
- **Image**: mongo:7-jammy
- **Internal Port**: 27017 (not exposed externally)
- **Health Check**: Every 30s
- **Resources**: 1 CPU, 1GB RAM limit
- **Data Persistence**: `mongodb_data` volume

### 2. Backend
- **Build**: Multi-stage, production-only deps
- **Port**: 5000 (configurable via BACKEND_PORT)
- **Health Check**: Every 30s at `/api/health`
- **Resources**: 0.5 CPU, 512MB RAM limit
- **Security**: Non-root user, no new privileges

### 3. Frontend
- **Build**: React optimized + Nginx
- **Port**: 80 (configurable via FRONTEND_PORT)
- **Health Check**: Every 30s
- **Resources**: 0.25 CPU, 128MB RAM limit
- **Security**: Read-only filesystem

## 🔧 Maintenance

### View Logs
```bash
# All services
docker-compose logs -f

# Specific service
docker-compose logs -f backend
docker-compose logs -f frontend
docker-compose logs -f mongodb
```

### Restart Service
```bash
docker-compose restart backend
docker-compose restart frontend
```

### Update Application
```bash
# Pull latest code
git pull

# Rebuild and restart
docker-compose up -d --build

# Remove old images
docker image prune -f
```

### Backup Database
```bash
# Backup
docker exec thinkboard_mongodb mongodump --authenticationDatabase admin -u admin -p your_password -o /data/backup

# Copy backup to host
docker cp thinkboard_mongodb:/data/backup ./backup

# Restore
docker exec -i thinkboard_mongodb mongorestore --authenticationDatabase admin -u admin -p your_password /data/backup
```

## 🔒 Security Best Practices

1. **Never commit .env file** - Already in .gitignore
2. **Use strong passwords** - Min 16 characters, mixed case, numbers, symbols
3. **Rotate credentials regularly** - Every 90 days
4. **Use HTTPS in production** - Add reverse proxy (Nginx/Traefik)
5. **Enable firewall** - Only expose necessary ports
6. **Keep images updated** - Regularly rebuild with latest base images
7. **Monitor logs** - Set up log aggregation
8. **Use secrets management** - Docker Secrets or vault in production

## 🌍 Production Deployment

### With Reverse Proxy (Recommended)

Use Nginx or Traefik to handle:
- SSL/TLS termination
- Domain routing
- Load balancing
- Rate limiting

Example Nginx reverse proxy:
```nginx
server {
    listen 443 ssl http2;
    server_name yourdomain.com;
    
    ssl_certificate /path/to/cert.pem;
    ssl_certificate_key /path/to/key.pem;
    
    location / {
        proxy_pass http://localhost:80;
        proxy_set_header Host $host;
        proxy_set_header X-Real-IP $remote_addr;
    }
    
    location /api {
        proxy_pass http://localhost:5000;
        proxy_set_header Host $host;
        proxy_set_header X-Real-IP $remote_addr;
    }
}
```

### Cloud Deployment Options

- **AWS**: ECS with Fargate
- **Azure**: Container Instances or AKS
- **GCP**: Cloud Run or GKE
- **DigitalOcean**: App Platform or Droplets
- **Railway/Render**: Direct Docker deployment

## 📈 Monitoring

Add health check endpoint to backend:
```javascript
// src/server.js
app.get('/api/health', (req, res) => {
  res.status(200).json({ status: 'healthy', timestamp: new Date() });
});
```

Monitor container stats:
```bash
docker stats
```

## 🐛 Troubleshooting

### Services not starting
```bash
# Check logs
docker-compose logs

# Verify .env file exists
ls -la .env

# Check service status
docker-compose ps
```

### Health checks failing
```bash
# Wait for startup (40s)
# Check specific service
docker-compose logs backend
```

### Out of memory
```bash
# Increase Docker memory limit
# Or adjust limits in docker-compose.yml
```

### Port conflicts
```bash
# Change ports in .env
BACKEND_PORT=5001
FRONTEND_PORT=8080
```

## 🔄 CI/CD Integration

Example GitHub Actions workflow:
```yaml
name: Deploy
on:
  push:
    branches: [main]

jobs:
  deploy:
    runs-on: ubuntu-latest
    steps:
      - uses: actions/checkout@v2
      - name: Build and push
        run: |
          docker-compose build
          docker-compose push
      - name: Deploy to production
        run: |
          ssh user@server 'cd /app && docker-compose pull && docker-compose up -d'
```
