import { Controller, Get, Post, Put, Delete, Body, Param, Query, Inject } from '@nestjs/common';
import { ClientProxy } from '@nestjs/microservices';
import { ApiGatewayService } from './api-gateway.service';
import { firstValueFrom } from 'rxjs';

@Controller()
export class ApiGatewayController {
  constructor(
    private readonly apiGatewayService: ApiGatewayService,
    @Inject('USER_SERVICE') private readonly userClient: ClientProxy,
    @Inject('DEVICE_SERVICE') private readonly deviceClient: ClientProxy,
  ) {}

  // User routes
  @Get('users')
  async getUsers() {
    console.log('[ApiGateway] GET /users - Fetching all users');
    return firstValueFrom(this.userClient.send('get_users', {}));
  }

  @Get('users/search')
  async searchUsers(@Query('q') query: string) {
    console.log(`[ApiGateway] GET /users/search - Searching users with query: ${query}`);
    return firstValueFrom(this.userClient.send('search_users', { query }));
  }

  @Get('users/:id')
  async getUser(@Param('id') id: string) {
    console.log(`[ApiGateway] GET /users/${id} - Fetching user`);
    return firstValueFrom(this.userClient.send('get_user', { id }));
  }

  @Post('users')
  async createUser(@Body() createUserDto: any) {
    console.log(`[ApiGateway] POST /users - Creating user: ${createUserDto.email}`);
    return firstValueFrom(this.userClient.send('create_user', createUserDto));
  }

  @Put('users/:id')
  async updateUser(@Param('id') id: string, @Body() updateUserDto: any) {
    console.log(`[ApiGateway] PUT /users/${id} - Updating user`);
    return firstValueFrom(
      this.userClient.send('update_user', { id, ...updateUserDto }),
    );
  }

  @Delete('users/:id')
  async deleteUser(@Param('id') id: string) {
    console.log(`[ApiGateway] DELETE /users/${id} - Deleting user`);
    return firstValueFrom(this.userClient.send('delete_user', { id }));
  }

  // Device routes
  @Get('devices')
  async getDevices() {
    console.log('[ApiGateway] GET /devices - Fetching all devices');
    return firstValueFrom(this.deviceClient.send('get_devices', {}));
  }

  @Get('devices/:id')
  async getDevice(@Param('id') id: string) {
    console.log(`[ApiGateway] GET /devices/${id} - Fetching device`);
    return firstValueFrom(this.deviceClient.send('get_device', { id }));
  }

  @Post('devices')
  async createDevice(@Body() createDeviceDto: any) {
    console.log(`[ApiGateway] POST /devices - Creating device: ${createDeviceDto.name}`);
    return firstValueFrom(this.deviceClient.send('create_device', createDeviceDto));
  }

  @Put('devices/:id')
  async updateDevice(@Param('id') id: string, @Body() updateDeviceDto: any) {
    console.log(`[ApiGateway] PUT /devices/${id} - Updating device`);
    return firstValueFrom(
      this.deviceClient.send('update_device', { id, ...updateDeviceDto }),
    );
  }

  @Delete('devices/:id')
  async deleteDevice(@Param('id') id: string) {
    console.log(`[ApiGateway] DELETE /devices/${id} - Deleting device`);
    return firstValueFrom(this.deviceClient.send('delete_device', { id }));
  }

  // Device Pin routes
  @Put('devices/:id/pins')
  async updatePin(
    @Param('id') id: string,
    @Body() updatePinDto: { pinNumber: number; adcValue?: number; gpioValue?: number; mode?: string },
  ) {
    console.log(`[ApiGateway] PUT /devices/${id}/pins - Updating pin ${updatePinDto.pinNumber}`);
    return firstValueFrom(
      this.deviceClient.send('update_pin', { deviceId: id, ...updatePinDto }),
    );
  }

  @Get('devices/:id/pins')
  async getAllPins(@Param('id') id: string) {
    console.log(`[ApiGateway] GET /devices/${id}/pins - Fetching all pins`);
    return firstValueFrom(this.deviceClient.send('get_all_pins', { deviceId: id }));
  }

  // IMPORTANT: More specific routes (with literal paths) must come BEFORE parameterized routes
  // Otherwise /devices/:id/pins/history matches /devices/:id/pins/:pinNumber with pinNumber="history"
  @Get('devices/:id/pins/history')
  async getAllPinsHistory(
    @Param('id') id: string,
    @Query('limit') limit?: string,
  ) {
    console.log(`[ApiGateway] GET /devices/${id}/pins/history - Fetching all pins history`);
    try {
      const result = await firstValueFrom(
        this.deviceClient.send('get_pin_history', {
          deviceId: id,
          limit: limit ? parseInt(limit) : undefined,
        }),
      );
      console.log(`[ApiGateway] GET /devices/${id}/pins/history - Success, returning ${result.history?.length || 0} entries`);
      return result;
    } catch (error: any) {
      console.error(`[ApiGateway] GET /devices/${id}/pins/history - Error:`, error.message);
      throw error;
    }
  }

  @Get('devices/:id/pins/:pinNumber/history')
  async getPinHistory(
    @Param('id') id: string,
    @Param('pinNumber') pinNumber: string,
    @Query('limit') limit?: string,
  ) {
    console.log(`[ApiGateway] GET /devices/${id}/pins/${pinNumber}/history - Fetching pin history`);
    return firstValueFrom(
      this.deviceClient.send('get_pin_history', {
        deviceId: id,
        pinNumber: parseInt(pinNumber),
        limit: limit ? parseInt(limit) : undefined,
      }),
    );
  }

  @Get('devices/:id/pins/:pinNumber')
  async getPin(@Param('id') id: string, @Param('pinNumber') pinNumber: string) {
    console.log(`[ApiGateway] GET /devices/${id}/pins/${pinNumber} - Fetching pin`);
    return firstValueFrom(
      this.deviceClient.send('get_pin', { deviceId: id, pinNumber: parseInt(pinNumber) }),
    );
  }

  // Authentication routes
  @Post('auth/login')
  async login(@Body() loginDto: any) {
    console.log(`[ApiGateway] POST /auth/login - Login attempt for: ${loginDto.email}`);
    return firstValueFrom(this.userClient.send('login', loginDto));
  }

  @Post('auth/register')
  async register(@Body() createUserDto: any) {
    console.log(`[ApiGateway] POST /auth/register - Registering user: ${createUserDto.email}`);
    return firstValueFrom(this.userClient.send('create_user', createUserDto));
  }

  // Script route to update data in DB
  @Post('script/update-device-pins')
  async updateDevicePins(@Body() scriptData: { deviceId: string; pins: Array<{ pinNumber: number; adcValue?: number; gpioValue?: number; mode?: string }> }) {
    console.log(`[ApiGateway] POST /script/update-device-pins - Updating ${scriptData.pins.length} pins for device: ${scriptData.deviceId}`);
    try {
      const result = await firstValueFrom(
        this.deviceClient.send('update_pins_bulk', {
          deviceId: scriptData.deviceId,
          pins: scriptData.pins,
        }),
      );
      console.log(`[ApiGateway] Script - Updated ${scriptData.pins.length} pins successfully`);
      return {
        deviceId: scriptData.deviceId,
        totalPins: scriptData.pins.length,
        success: true,
        result,
        service: 'api-gateway',
      };
    } catch (error: any) {
      console.error(`[ApiGateway] Script - Failed to update pins:`, error.message);
      return {
        deviceId: scriptData.deviceId,
        totalPins: scriptData.pins.length,
        success: false,
        error: error.message,
        service: 'api-gateway',
      };
    }
  }

  @Post('script/bulk-update-devices')
  async bulkUpdateDevices(@Body() scriptData: { devices: Array<{ id: string; name?: string; status?: string; type?: string }> }) {
    console.log(`[ApiGateway] POST /script/bulk-update-devices - Updating ${scriptData.devices.length} devices`);
    const results: Array<{ deviceId: string; success: boolean; result?: any; error?: string }> = [];
    
    for (const device of scriptData.devices) {
      try {
        const { id, ...updateData } = device;
        const result = await firstValueFrom(
          this.deviceClient.send('update_device', { id, ...updateData }),
        );
        results.push({ deviceId: id, success: true, result });
        console.log(`[ApiGateway] Script - Updated device ${id} successfully`);
      } catch (error) {
        results.push({ deviceId: device.id, success: false, error: error.message });
        console.error(`[ApiGateway] Script - Failed to update device ${device.id}:`, error.message);
      }
    }
    
    return {
      totalDevices: scriptData.devices.length,
      results,
      service: 'api-gateway',
    };
  }

  @Get('health')
  healthCheck() {
    return { status: 'ok', service: 'api-gateway' };
  }
}
