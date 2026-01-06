# Network Management System (NMS)

A microservices-based network management system built with NestJS, React, MongoDB, and NATS.

## Architecture

- **API Gateway**: HTTP entry point (port 3000) that communicates with microservices via NATS
- **User Service**: Microservice handling user authentication and management
- **Device Service**: Microservice managing devices with 16-pin configuration (ADC + GPIO)
- **Frontend**: React application with routing (port 3001)
- **MongoDB**: Database for user and device data
- **NATS**: Message broker for inter-service communication
- **Redis**: Caching layer

## Quick Start

### Prerequisites

- Node.js 20+
- Docker and Docker Compose
- npm

### Installation

1. Clone the repository
2. Install dependencies:
   ```bash
   npm install
   cd frontend && npm install && cd ..
   ```

### Development with Hot Reload

Start all services with hot reload (auto-detects code changes):

```bash
npm run dev
```

This will:
- Start Docker services (MongoDB, Redis, NATS)
- Start all backend services with watch mode
- Start frontend with Vite hot reload

Or start services individually:

```bash
# Backend services (with hot reload)
npm run start:dev:api-gateway  # API Gateway
npm run start:dev:user          # User Service
npm run start:dev:device        # Device Service
npm run start:dev:all           # All backend services

# Frontend (with hot reload)
npm run dev:frontend
```

### Docker Commands

```bash
# Start all services
npm run docker:up

# Stop all services
npm run docker:down

# Restart services
npm run docker:restart

# View logs
npm run docker:logs

# Build images
npm run docker:build

# Rebuild and start
npm run docker:rebuild

# View running containers
npm run docker:ps

# Scale services
npm run docker:scale
```

### Seed Database

Create sample users and devices:

```bash
npm run seed
```

Or with custom API URL:

```bash
API_URL=http://localhost:3000 node scripts/seed.js
```

## Project Structure

```
nms/
├── src/
│   ├── api-gateway/     # HTTP API Gateway
│   ├── user/            # User microservice
│   └── device/          # Device microservice
├── frontend/            # React frontend
├── scripts/             # Utility scripts
│   ├── seed.js         # Database seeding script
│   └── dev.js          # Development startup script
└── tools/
    └── docker/         # Docker configurations
```

## API Endpoints

### Users
- `GET /users` - Get all users
- `GET /users/:id` - Get user by ID
- `POST /users` - Create user
- `PUT /users/:id` - Update user
- `DELETE /users/:id` - Delete user
- `POST /auth/login` - Login
- `POST /auth/register` - Register

### Devices
- `GET /devices` - Get all devices
- `GET /devices/:id` - Get device by ID
- `POST /devices` - Create device
- `PUT /devices/:id` - Update device
- `DELETE /devices/:id` - Delete device
- `GET /devices/:id/pins` - Get all pins
- `GET /devices/:id/pins/:pinNumber` - Get specific pin
- `PUT /devices/:id/pins` - Update pin

### Scripts
- `POST /script/update-device-pins` - Bulk update device pins
- `POST /script/bulk-update-devices` - Bulk update devices

## Features

- ✅ Microservices architecture with NATS
- ✅ MongoDB for data persistence
- ✅ User authentication with bcrypt
- ✅ Device management with 16-pin configuration
- ✅ Hot reload for development
- ✅ Docker containerization
- ✅ Scalable services (can scale user/device services)
- ✅ Frontend with routing and multiple pages
- ✅ Console logging for all operations

## Environment Variables

- `PORT` - API Gateway port (default: 3000)
- `NATS_URL` - NATS server URL (default: nats://nms_communication:4222)
- `MONGODB_URI` - MongoDB connection string
- `FRONTEND_URL` - Frontend URL for CORS (default: http://localhost:3001)

## Development

### Hot Reload

- **Backend**: Uses NestJS watch mode (`--watch` flag)
- **Frontend**: Uses Vite HMR (Hot Module Replacement)

Code changes are automatically detected and services restart/reload.

### Logging

All services log operations to console with prefixes:
- `[ApiGateway]` - API Gateway operations
- `[UserService]` - User service operations
- `[DeviceService]` - Device service operations

## License

UNLICENSED
