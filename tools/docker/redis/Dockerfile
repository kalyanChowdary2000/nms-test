FROM redis:7.0

WORKDIR /data

# Copy the Redis configuration file
COPY ./redis.conf /etc/redis/redis.conf

# Expose default Redis port
EXPOSE 6379

# Start Redis with the custom config
CMD ["redis-server", "/etc/redis/redis.conf"]
