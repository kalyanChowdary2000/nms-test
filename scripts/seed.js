const axios = require('axios');

const API_URL = process.env.API_URL || 'http://localhost:3000';

// Sample users data
const users = [
  { name: 'John Doe', email: 'john.doe@example.com', password: 'password123' },
  { name: 'Jane Smith', email: 'jane.smith@example.com', password: 'password123' },
  { name: 'Bob Johnson', email: 'bob.johnson@example.com', password: 'password123' },
  { name: 'Alice Williams', email: 'alice.williams@example.com', password: 'password123' },
  { name: 'Charlie Brown', email: 'charlie.brown@example.com', password: 'password123' },
];

// Sample devices data
const devices = [
  { name: 'Sensor Node 1', type: 'sensor', description: 'Temperature and humidity sensor' },
  { name: 'Sensor Node 2', type: 'sensor', description: 'Motion detection sensor' },
  { name: 'Actuator Node 1', type: 'actuator', description: 'Smart relay controller' },
  { name: 'Actuator Node 2', type: 'actuator', description: 'Motor controller' },
  { name: 'Gateway Device', type: 'gateway', description: 'Main network gateway' },
  { name: 'IoT Device 1', type: 'iot', description: 'General purpose IoT device' },
  { name: 'IoT Device 2', type: 'iot', description: 'General purpose IoT device' },
  { name: 'Monitoring Device', type: 'monitor', description: 'System monitoring device' },
];

async function createUser(userData) {
  try {
    // Try /users endpoint first (works), fallback to /auth/register
    let response;
    try {
      response = await axios.post(`${API_URL}/users`, userData);
    } catch (err) {
      // If /users fails, try /auth/register
      response = await axios.post(`${API_URL}/auth/register`, userData);
    }
    console.log(`✓ Created user: ${userData.email} (ID: ${response.data.user._id || response.data.user.id})`);
    return response.data.user;
  } catch (error) {
    if (error.response?.status === 409 || error.response?.status === 400) {
      console.log(`⚠ User already exists: ${userData.email}`);
      return null;
    }
    console.error(`✗ Failed to create user ${userData.email}:`, error.response?.data || error.message);
    return null;
  }
}

async function createDevice(deviceData) {
  try {
    const response = await axios.post(`${API_URL}/devices`, deviceData);
    console.log(`✓ Created device: ${deviceData.name} (ID: ${response.data.device._id || response.data.device.id})`);
    return response.data.device;
  } catch (error) {
    console.error(`✗ Failed to create device ${deviceData.name}:`, error.response?.data || error.message);
    return null;
  }
}

async function seedDatabase() {
  console.log('🌱 Starting database seeding...\n');
  console.log(`API URL: ${API_URL}\n`);

  // Create users
  console.log('📝 Creating users...');
  const createdUsers = [];
  for (const user of users) {
    const createdUser = await createUser(user);
    if (createdUser) {
      createdUsers.push(createdUser);
    }
    await new Promise(resolve => setTimeout(resolve, 100)); // Small delay
  }
  console.log(`\n✓ Created ${createdUsers.length} users\n`);

  // Create devices
  console.log('🔧 Creating devices...');
  const createdDevices = [];
  for (const device of devices) {
    const createdDevice = await createDevice(device);
    if (createdDevice) {
      createdDevices.push(createdDevice);
    }
    await new Promise(resolve => setTimeout(resolve, 100)); // Small delay
  }
  console.log(`\n✓ Created ${createdDevices.length} devices\n`);

  // Update some device pins with random values
  if (createdDevices.length > 0) {
    console.log('📌 Updating device pins...');
    for (const device of createdDevices.slice(0, 3)) { // Update first 3 devices
      const deviceId = device._id || device.id;
      const pinUpdates = Array.from({ length: 16 }, (_, i) => ({
        pinNumber: i,
        adcValue: Math.floor(Math.random() * 4096),
        gpioValue: Math.floor(Math.random() * 2),
      }));

      try {
        // Try script endpoint first, fallback to individual pin updates
        try {
          await axios.post(`${API_URL}/script/update-device-pins`, {
            deviceId,
            pins: pinUpdates,
          });
          console.log(`✓ Updated pins for device: ${device.name} (bulk)`);
        } catch (scriptError) {
          // Fallback: update pins individually
          console.log(`⚠ Bulk update not available, updating pins individually for: ${device.name}`);
          let successCount = 0;
          for (const pinUpdate of pinUpdates) {
            try {
              await axios.put(`${API_URL}/devices/${deviceId}/pins`, pinUpdate);
              successCount++;
            } catch (pinError) {
              // Ignore individual pin errors
            }
            await new Promise(resolve => setTimeout(resolve, 50));
          }
          console.log(`✓ Updated ${successCount}/${pinUpdates.length} pins for device: ${device.name}`);
        }
      } catch (error) {
        console.error(`✗ Failed to update pins for ${device.name}:`, error.response?.data?.message || error.message);
      }
      await new Promise(resolve => setTimeout(resolve, 200));
    }
    console.log('');
  }

  console.log('✅ Database seeding completed!');
  console.log(`\nSummary:`);
  console.log(`  - Users: ${createdUsers.length}/${users.length}`);
  console.log(`  - Devices: ${createdDevices.length}/${devices.length}`);
}

// Run the seed function
seedDatabase().catch((error) => {
  console.error('❌ Seeding failed:', error);
  process.exit(1);
});

