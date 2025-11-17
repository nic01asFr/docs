# Docs Production Deployment Guide

## Overview

This deployment configures the Docs collaborative editing platform on `docs.colaig.fr` with the following architecture:

### Services & URLs
- **Main Application**: https://docs.colaig.fr (Next.js frontend)
- **API Backend**: https://docs-api.colaig.fr (Django REST API + WebSocket collaboration)
- **Authentication**: https://docs-auth.colaig.fr (Keycloak OIDC provider)

### Technology Stack
- **Frontend**: Next.js (static export)
- **Backend**: Django + Django REST Framework
- **Real-time collaboration**: Y.js + HocusPocus (y-provider service)
- **Authentication**: Keycloak (OpenID Connect)
- **Database**: PostgreSQL 16
- **Cache**: Redis 5
- **Storage**: MinIO (S3-compatible)
- **Reverse Proxy**: Traefik (handles SSL/TLS)
- **Task Queue**: Celery

## Prerequisites

1. **VPS with Docker & Docker Compose**
   - Docker 20.10+
   - Docker Compose v2.32+

2. **DNS Configuration**
   - `docs.colaig.fr` → Your VPS IP
   - `docs-api.colaig.fr` → Your VPS IP
   - `docs-auth.colaig.fr` → Your VPS IP

3. **Traefik Proxy Network**
   ```bash
   docker network create proxy
   ```

4. **Traefik running with Let's Encrypt**
   - See `/root/docker/reverse-proxy/` for Traefik configuration

## Installation Steps

### 1. Initial Setup

Run the setup script to generate secure credentials:

```bash
cd /root/docker/Docs
./setup-production.sh
```

This script will:
- Generate secure random passwords and API keys
- Create `.env` file with Minio, Keycloak, and database credentials
- Update all environment files in `env.d/production/`
- Update Keycloak realm configuration with generated client secret
- Create a credentials file with all passwords (save securely!)

### 2. Review Configuration

Edit configuration files if needed:

**Email Settings** (`env.d/production/common`):
```bash
DJANGO_EMAIL_HOST=smtp.your-provider.com
DJANGO_EMAIL_PORT=587
DJANGO_EMAIL_USE_TLS=true
DJANGO_DEFAULT_FROM_EMAIL=noreply@colaig.fr
```

**AI Features** (optional, `env.d/production/common`):
```bash
AI_FEATURE_ENABLED=true
AI_BASE_URL=https://api.openai.com
AI_API_KEY=your-openai-api-key
AI_MODEL=gpt-4
```

Set `AI_FEATURE_ENABLED=false` to disable AI features.

### 3. Build and Start Services

```bash
# Build images
docker compose -f docker-compose.prod.yml build

# Start all services
docker compose -f docker-compose.prod.yml up -d
```

### 4. Initialize Database

```bash
# Run migrations
docker compose -f docker-compose.prod.yml exec app python manage.py migrate

# Create Django superuser
docker compose -f docker-compose.prod.yml exec app python manage.py createsuperuser

# (Optional) Load demo data
docker compose -f docker-compose.prod.yml exec app python manage.py create_demo
```

### 5. Verify Deployment

Check that all services are running:

```bash
docker compose -f docker-compose.prod.yml ps
```

Check logs for errors:

```bash
# All services
docker compose -f docker-compose.prod.yml logs -f

# Specific service
docker compose -f docker-compose.prod.yml logs -f app
docker compose -f docker-compose.prod.yml logs -f frontend
docker compose -f docker-compose.prod.yml logs -f keycloak
```

### 6. Access the Application

1. **Main Application**: https://docs.colaig.fr
   - Users can register and login via Keycloak
   - Create and collaborate on documents

2. **Keycloak Admin**: https://docs-auth.colaig.fr
   - Login with credentials from setup script
   - Manage users, roles, and authentication settings

3. **Django Admin**: https://docs-api.colaig.fr/admin/
   - Login with superuser created in step 4
   - Manage templates, documents, and backend data

## Architecture Details

### API Endpoints

The backend exposes a REST API at `https://docs-api.colaig.fr/api/v1.0/`:

- `GET /api/v1.0/documents/` - List user's documents
- `POST /api/v1.0/documents/` - Create new document
- `GET /api/v1.0/documents/{id}/` - Get document details
- `PATCH /api/v1.0/documents/{id}/` - Update document
- `DELETE /api/v1.0/documents/{id}/` - Delete document
- `GET /api/v1.0/documents/{id}/accesses/` - Manage document permissions
- `GET /api/v1.0/templates/` - List available templates
- `GET /api/v1.0/users/` - User management
- `GET /api/v1.0/config/` - Frontend configuration

### Real-time Collaboration

The y-provider service handles WebSocket connections for real-time collaborative editing:

- **WebSocket URL**: `wss://docs.colaig.fr/collaboration/ws/`
- **Protocol**: Y.js CRDT (Conflict-free Replicated Data Type)
- **Backend**: HocusPocus server

### Authentication Flow

1. User accesses https://docs.colaig.fr
2. Frontend redirects to Keycloak for authentication
3. Keycloak authenticates user and issues JWT token
4. Frontend receives token and makes API calls to backend
5. Backend validates token with Keycloak JWKS endpoint
6. User can access documents based on permissions

### Storage

- **Database**: PostgreSQL stores documents metadata, user permissions, templates
- **Object Storage**: MinIO stores document content, images, attachments
- **Redis**: Caches session data and temporary values

## Maintenance

### Backup

**Database Backup**:
```bash
# Backup main database
docker compose -f docker-compose.prod.yml exec postgresql pg_dump -U docs docs > docs-backup-$(date +%Y%m%d).sql

# Backup Keycloak database
docker compose -f docker-compose.prod.yml exec kc_postgresql pg_dump -U docs keycloak > keycloak-backup-$(date +%Y%m%d).sql
```

**MinIO Backup** (object storage):
```bash
# Access MinIO client
docker compose -f docker-compose.prod.yml run --rm createbuckets mc mirror docs/docs-media-storage /backup/minio/
```

### Update/Rebuild

```bash
# Pull latest code
cd /root/docker/Docs
git pull

# Rebuild and restart
docker compose -f docker-compose.prod.yml up -d --build

# Run new migrations
docker compose -f docker-compose.prod.yml exec app python manage.py migrate
```

### Logs

```bash
# View logs
docker compose -f docker-compose.prod.yml logs -f [service-name]

# Log locations (inside containers)
# Django: stdout/stderr (captured by Docker)
# Nginx: /var/log/nginx/
# Keycloak: stdout/stderr
```

### Scale Services

```bash
# Scale celery workers
docker compose -f docker-compose.prod.yml up -d --scale celery=3
```

## Troubleshooting

### Frontend can't connect to API

Check CORS settings in `env.d/production/common`:
```bash
DJANGO_ALLOWED_HOSTS=docs.colaig.fr,docs-api.colaig.fr
```

### Authentication errors

1. Verify Keycloak is accessible at https://docs-auth.colaig.fr
2. Check realm configuration has correct redirect URIs
3. Verify OIDC client secret matches in both:
   - `env.d/production/common` (OIDC_RP_CLIENT_SECRET)
   - `docker/auth/realm-production.json` (client.secret)

### Real-time collaboration not working

1. Check y-provider service is running
2. Verify WebSocket connection at browser console
3. Check COLLABORATION_WS_URL in environment
4. Ensure Traefik is properly forwarding WebSocket connections

### Permission denied errors

Check file permissions for mounted volumes:
```bash
docker compose -f docker-compose.prod.yml exec app ls -la /data
```

## Security Considerations

1. **Credentials**: All generated passwords are in the credentials file created by setup script. Store securely and delete from server.

2. **HTTPS Only**: All services enforce HTTPS via Traefik

3. **Keycloak Security**:
   - Password policy: minimum 12 characters, mixed case, numbers, special chars
   - Brute force protection enabled
   - Email verification can be enabled
   - SSL required for external connections

4. **Django Security**:
   - SECRET_KEY is randomly generated
   - CSRF protection enabled
   - Session cookies are secure
   - SSL redirect enabled

5. **Network Isolation**:
   - Databases only accessible on internal network
   - MinIO not exposed externally
   - Only frontend, API, and Keycloak exposed via Traefik

## Environment Variables Reference

See `env.d/production/` for full configuration:

- `common` - Django, OIDC, collaboration, AI settings
- `postgresql` - Main database credentials
- `kc_postgresql` - Keycloak database credentials

Root `.env` file contains:
- MinIO credentials
- Keycloak admin credentials
- Keycloak database password

## Additional Resources

- **Docs Documentation**: https://github.com/numerique-gouv/impress
- **Keycloak Documentation**: https://www.keycloak.org/documentation
- **Y.js Documentation**: https://docs.yjs.dev/
- **Django REST Framework**: https://www.django-rest-framework.org/

## Support

For issues specific to this deployment:
1. Check logs: `docker compose -f docker-compose.prod.yml logs -f`
2. Verify all services are healthy: `docker compose -f docker-compose.prod.yml ps`
3. Review configuration in `env.d/production/`

For Docs-specific issues, see upstream documentation at https://github.com/numerique-gouv/impress
