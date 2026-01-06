import { Controller } from '@nestjs/common';
import { MessagePattern, Payload } from '@nestjs/microservices';
import { DeviceService } from './device.service';

@Controller()
export class DeviceController {
  constructor(private readonly deviceService: DeviceService) {}

  @MessagePattern('get_devices')
  async getDevices() {
    return this.deviceService.findAll();
  }

  @MessagePattern('get_device')
  async getDevice(@Payload() data: { id: string }) {
    return this.deviceService.findOne(data.id);
  }

  @MessagePattern('create_device')
  async createDevice(@Payload() data: any) {
    return this.deviceService.create(data);
  }

  @MessagePattern('update_device')
  async updateDevice(@Payload() data: { id: string; [key: string]: any }) {
    const { id, ...updateData } = data;
    return this.deviceService.update(id, updateData);
  }

  @MessagePattern('delete_device')
  async deleteDevice(@Payload() data: { id: string }) {
    return this.deviceService.remove(data.id);
  }

  @MessagePattern('update_pin')
  async updatePin(@Payload() data: { deviceId: string; pinNumber: number; adcValue?: number; gpioValue?: number; mode?: string }) {
    const { deviceId, ...pinData } = data;
    return this.deviceService.updatePin(deviceId, pinData);
  }

  @MessagePattern('get_pin')
  async getPin(@Payload() data: { deviceId: string; pinNumber: number }) {
    return this.deviceService.getPin(data.deviceId, data.pinNumber);
  }

  @MessagePattern('get_all_pins')
  async getAllPins(@Payload() data: { deviceId: string }) {
    return this.deviceService.getAllPins(data.deviceId);
  }
}

