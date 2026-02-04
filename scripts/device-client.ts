import axios from 'axios';

const API_URL = process.env.API_URL || 'http://localhost:3000';
const UPDATE_INTERVAL = parseInt(process.env.UPDATE_INTERVAL || '5000'); // 5 seconds default
const DEVICE_COUNT = parseInt(process.env.DEVICE_COUNT || '3'); // 3 devices default

interface Device {
  _id?: string;
  id?: string;
  name: string;
  type?: string;
  status?: string;
}

interface PinUpdate {
  pinNumber: number;
  adcValue?: number;
  gpioValue?: number;
  mode?: string;
}

const api = axios.create({
  baseURL: API_URL,
  headers: {
    'Content-Type': 'application/json',
  },
});

class DeviceClient {
  private deviceIds: string[] = [];
  private isRunning = false;
  private intervalId: NodeJS.Timeout | null = null;

  async createDevices(count: number): Promise<string[]> {
    console.log(`\n🚀 Creating ${count} devices...`);
    const deviceIds: string[] = [];

    for (let i = 1; i <= count; i++) {
      try {
        const deviceData = {
          name: `Device-${i}`,
          type: 'IoT Sensor',
          description: `Sample device ${i} for pin monitoring`,
          status: 'active',
        };

        const response = await api.post('/devices', deviceData);
        const deviceId = response.data.device?._id || response.data.device?.id || response.data._id;
        
        if (deviceId) {
          deviceIds.push(deviceId);
          console.log(`✅ Created device ${i}: ${deviceData.name} (ID: ${deviceId})`);
        } else {
          console.error(`❌ Failed to get device ID for device ${i}`);
        }
      } catch (error: any) {
        console.error(`❌ Error creating device ${i}:`, error.response?.data || error.message);
      }
    }

    return deviceIds;
  }

  async updateDevicePins(deviceId: string): Promise<void> {
    const pins: PinUpdate[] = [];

    // Update 8 GPIO pins (0-7)
    for (let pinNum = 0; pinNum < 8; pinNum++) {
      pins.push({
        pinNumber: pinNum,
        gpioValue: Math.floor(Math.random() * 2), // 0 or 1
        mode: 'output',
      });
    }

    // Update 8 ADC pins (8-15)
    for (let pinNum = 8; pinNum < 16; pinNum++) {
      pins.push({
        pinNumber: pinNum,
        adcValue: Math.floor(Math.random() * 4096), // 0-4095
        mode: 'input',
      });
    }

    try {
      const response = await api.post('/script/update-device-pins', {
        deviceId,
        pins,
      });

      if (response.data.success) {
        console.log(`📊 Device ${deviceId.substring(0, 8)}... - Updated ${response.data.totalPins}/16 pins successfully`);
      } else {
        console.error(`❌ Device ${deviceId.substring(0, 8)}... - Update failed: ${response.data.error || 'Unknown error'}`);
      }
    } catch (error: any) {
      console.error(`❌ Error updating pins for device ${deviceId}:`, error.response?.data || error.message);
    }
  }

  async start(deviceCount: number = DEVICE_COUNT, interval: number = UPDATE_INTERVAL): Promise<void> {
    if (this.isRunning) {
      console.log('⚠️  Client is already running. Stop it first.');
      return;
    }

    console.log('\n📡 Device Client Starting...');
    console.log(`   API URL: ${API_URL}`);
    console.log(`   Device Count: ${deviceCount}`);
    console.log(`   Update Interval: ${interval}ms\n`);

    // Create devices
    this.deviceIds = await this.createDevices(deviceCount);

    if (this.deviceIds.length === 0) {
      console.error('❌ No devices were created. Exiting.');
      return;
    }

    console.log(`\n✅ Created ${this.deviceIds.length} devices. Starting pin updates...\n`);

    // Start periodic updates
    this.isRunning = true;
    this.intervalId = setInterval(async () => {
      const timestamp = new Date().toLocaleTimeString();
      console.log(`\n⏰ [${timestamp}] Updating pins for ${this.deviceIds.length} devices...`);

      // Update all devices in parallel
      await Promise.all(
        this.deviceIds.map((deviceId) => this.updateDevicePins(deviceId))
      );
    }, interval);

    console.log(`\n🔄 Pin updates started. Press Ctrl+C to stop.\n`);
  }

  stop(): void {
    if (this.intervalId) {
      clearInterval(this.intervalId);
      this.intervalId = null;
    }
    this.isRunning = false;
    console.log('\n🛑 Device client stopped.');
  }
}

// Main execution
const client = new DeviceClient();

// Handle graceful shutdown
process.on('SIGINT', () => {
  console.log('\n\n🛑 Received SIGINT. Shutting down gracefully...');
  client.stop();
  process.exit(0);
});

process.on('SIGTERM', () => {
  console.log('\n\n🛑 Received SIGTERM. Shutting down gracefully...');
  client.stop();
  process.exit(0);
});

// Start the client
const deviceCount = parseInt(process.argv[2]) || DEVICE_COUNT;
const interval = parseInt(process.argv[3]) || UPDATE_INTERVAL;

client.start(deviceCount, interval).catch((error) => {
  console.error('❌ Fatal error:', error);
  process.exit(1);
});
