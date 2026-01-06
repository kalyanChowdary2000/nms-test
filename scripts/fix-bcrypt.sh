#!/bin/bash

echo "🔧 Fixing bcrypt in containers..."

# Rebuild user service container
echo "Rebuilding nms_user container..."
cd /root/nms/tools/docker
docker-compose -f docker-compose.dev.yml build --no-cache nms_user

# Restart the service
echo "Restarting nms_user..."
docker-compose -f docker-compose.dev.yml restart nms_user

echo "✅ Done! Check logs with: docker-compose -f docker-compose.dev.yml logs -f nms_user"

