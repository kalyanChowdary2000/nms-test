#!/bin/bash

# Development script to run all services with hot reload

echo "🚀 Starting NMS Development Environment"
echo ""

# Check if docker is running
if ! docker info > /dev/null 2>&1; then
    echo "❌ Docker is not running. Please start Docker first."
    exit 1
fi

# Start docker services
echo "📦 Starting Docker services..."
cd tools/docker
docker-compose up -d
cd ../..

# Wait for services to be ready
echo "⏳ Waiting for services to be ready..."
sleep 5

# Start backend services with watch mode
echo "🔧 Starting backend services with hot reload..."
echo "   - API Gateway (port 3000)"
echo "   - User Service (NATS)"
echo "   - Device Service (NATS)"
echo ""

# Run all services concurrently
npm run start:dev:all &

# Start frontend with hot reload
echo "🌐 Starting frontend with hot reload (port 3001)..."
cd frontend
npm run dev &
cd ..

echo ""
echo "✅ All services started!"
echo ""
echo "📍 Services:"
echo "   - API Gateway: http://localhost:3000"
echo "   - Frontend: http://localhost:3001"
echo "   - Dozzle (Logs): http://localhost:8080"
echo ""
echo "Press Ctrl+C to stop all services"

# Wait for all background processes
wait

