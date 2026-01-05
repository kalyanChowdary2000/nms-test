import { Module } from '@nestjs/common';
import { DeviceController } from './controllers/device.controller';

@Module({
  imports: [],
  controllers: [DeviceController],
  providers: [],
})
export class DeviceModule {}
