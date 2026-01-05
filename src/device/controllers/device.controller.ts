import { Controller, Get } from '@nestjs/common';

@Controller('device')
export class DeviceController {
  @Get()
  getDevices(): string {
    return 'Hello From Devices from controller';
  }
}
