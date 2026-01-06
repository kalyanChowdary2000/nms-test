const mongoose = require('mongoose');

const uri = 'mongodb://root:password@localhost:27017/nms?authSource=admin';

async function checkMongo() {
  try {
    await mongoose.connect(uri);
    console.log('✅ Connected to MongoDB');
    
    const db = mongoose.connection.db;
    const users = await db.collection('users').find({}).toArray();
    const devices = await db.collection('devices').find({}).toArray();
    
    console.log(`\n📊 Database Statistics:`);
    console.log(`   Users: ${users.length}`);
    console.log(`   Devices: ${devices.length}`);
    
    if (users.length > 0) {
      console.log(`\n👥 Users:`);
      users.forEach(user => {
        console.log(`   - ${user.email} (${user.name})`);
      });
    }
    
    if (devices.length > 0) {
      console.log(`\n🔧 Devices:`);
      devices.forEach(device => {
        console.log(`   - ${device.name} (${device.type || 'N/A'})`);
      });
    }
    
  } catch (error) {
    console.error('❌ Error:', error.message);
  } finally {
    await mongoose.connection.close();
  }
}

checkMongo();
