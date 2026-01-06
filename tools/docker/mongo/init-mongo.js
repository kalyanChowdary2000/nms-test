// Initialize MongoDB with nms database
db = db.getSiblingDB('nms');

// Create collections
db.createCollection('users');
db.createCollection('devices');

// Create indexes
db.users.createIndex({ email: 1 }, { unique: true });
db.devices.createIndex({ name: 1 });

print('✅ MongoDB initialized with nms database');
