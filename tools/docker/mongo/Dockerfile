FROM mongo:6.0.2

COPY mongo.conf /etc/mongo.conf
COPY init-mongo.js /docker-entrypoint-initdb.d/init-mongo.js

CMD ["mongod", "--config", "/etc/mongo.conf"]
