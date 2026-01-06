import { Injectable, NotFoundException } from '@nestjs/common';
import { InjectModel } from '@nestjs/mongoose';
import { Model } from 'mongoose';
import { Device, DeviceDocument } from './schemas/device.schema';
import { CreateDeviceDto } from './dto/create-device.dto';
import { UpdatePinDto } from './dto/update-pin.dto';

@Injectable()
export class DeviceService {
  constructor(
    @InjectModel(Device.name) private deviceModel: Model<DeviceDocument>,
  ) {}

  async findAll() {
    console.log('[DeviceService] findAll - Fetching all devices');
    const devices = await this.deviceModel.find().exec();
    console.log(`[DeviceService] findAll - Found ${devices.length} devices`);
    return { devices, service: 'device-service' };
  }

  async findOne(id: string) {
    console.log(`[DeviceService] findOne - Fetching device with id: ${id}`);
    const device = await this.deviceModel.findById(id).exec();
    if (!device) {
      console.log(`[DeviceService] findOne - Device not found: ${id}`);
      return { error: 'Device not found' };
    }
    console.log(`[DeviceService] findOne - Device found: ${device.name}`);
    return { device, service: 'device-service' };
  }

  async create(createDeviceDto: CreateDeviceDto) {
    console.log(`[DeviceService] create - Creating device: ${createDeviceDto.name}`);
    // Initialize 16 pins (0-15) with default values
    const pins = Array.from({ length: 16 }, (_, i) => ({
      pinNumber: i,
      adcValue: 0,
      gpioValue: 0,
      mode: 'input',
    }));

    const newDevice = new this.deviceModel({
      ...createDeviceDto,
      pins,
      status: 'inactive',
    });
    const savedDevice = await newDevice.save();
    console.log(`[DeviceService] create - Device created successfully: ${savedDevice._id} with ${pins.length} pins`);
    return { device: savedDevice, service: 'device-service' };
  }

  async update(id: string, updateDeviceDto: any) {
    console.log(`[DeviceService] update - Updating device with id: ${id}`);
    const updatedDevice = await this.deviceModel
      .findByIdAndUpdate(id, updateDeviceDto, { new: true })
      .exec();
    if (!updatedDevice) {
      console.log(`[DeviceService] update - Device not found: ${id}`);
      return { error: 'Device not found' };
    }
    console.log(`[DeviceService] update - Device updated successfully: ${updatedDevice.name}`);
    return { device: updatedDevice, service: 'device-service' };
  }

  async remove(id: string) {
    console.log(`[DeviceService] remove - Deleting device with id: ${id}`);
    const deletedDevice = await this.deviceModel.findByIdAndDelete(id).exec();
    if (!deletedDevice) {
      console.log(`[DeviceService] remove - Device not found: ${id}`);
      return { error: 'Device not found' };
    }
    console.log(`[DeviceService] remove - Device deleted successfully: ${deletedDevice.name}`);
    return { device: deletedDevice, service: 'device-service' };
  }

  async updatePin(deviceId: string, updatePinDto: UpdatePinDto) {
    console.log(`[DeviceService] updatePin - Updating pin ${updatePinDto.pinNumber} for device: ${deviceId}`);
    const device = await this.deviceModel.findById(deviceId).exec();
    if (!device) {
      console.log(`[DeviceService] updatePin - Device not found: ${deviceId}`);
      throw new NotFoundException('Device not found');
    }

    const pinIndex = device.pins.findIndex(
      (p) => p.pinNumber === updatePinDto.pinNumber,
    );

    if (pinIndex === -1) {
      // Pin doesn't exist, create it
      console.log(`[DeviceService] updatePin - Creating new pin ${updatePinDto.pinNumber}`);
      device.pins.push({
        pinNumber: updatePinDto.pinNumber,
        adcValue: updatePinDto.adcValue ?? 0,
        gpioValue: updatePinDto.gpioValue ?? 0,
        mode: updatePinDto.mode ?? 'input',
      });
    } else {
      // Update existing pin
      console.log(`[DeviceService] updatePin - Updating existing pin ${updatePinDto.pinNumber}`);
      if (updatePinDto.adcValue !== undefined) {
        console.log(`[DeviceService] updatePin - Setting ADC value: ${updatePinDto.adcValue}`);
        device.pins[pinIndex].adcValue = updatePinDto.adcValue;
      }
      if (updatePinDto.gpioValue !== undefined) {
        console.log(`[DeviceService] updatePin - Setting GPIO value: ${updatePinDto.gpioValue}`);
        device.pins[pinIndex].gpioValue = updatePinDto.gpioValue;
      }
      if (updatePinDto.mode) {
        console.log(`[DeviceService] updatePin - Setting mode: ${updatePinDto.mode}`);
        device.pins[pinIndex].mode = updatePinDto.mode;
      }
    }

    const updatedDevice = await device.save();
    console.log(`[DeviceService] updatePin - Pin updated successfully for device: ${device.name}`);
    return { device: updatedDevice, service: 'device-service' };
  }

  async getPin(deviceId: string, pinNumber: number) {
    console.log(`[DeviceService] getPin - Fetching pin ${pinNumber} for device: ${deviceId}`);
    const device = await this.deviceModel.findById(deviceId).exec();
    if (!device) {
      console.log(`[DeviceService] getPin - Device not found: ${deviceId}`);
      throw new NotFoundException('Device not found');
    }

    const pin = device.pins.find((p) => p.pinNumber === pinNumber);
    if (!pin) {
      console.log(`[DeviceService] getPin - Pin ${pinNumber} not found for device: ${deviceId}`);
      return { error: 'Pin not found' };
    }

    console.log(`[DeviceService] getPin - Pin found: ${pinNumber}, ADC: ${pin.adcValue}, GPIO: ${pin.gpioValue}`);
    return { pin, service: 'device-service' };
  }

  async getAllPins(deviceId: string) {
    console.log(`[DeviceService] getAllPins - Fetching all pins for device: ${deviceId}`);
    const device = await this.deviceModel.findById(deviceId).exec();
    if (!device) {
      console.log(`[DeviceService] getAllPins - Device not found: ${deviceId}`);
      throw new NotFoundException('Device not found');
    }

    console.log(`[DeviceService] getAllPins - Found ${device.pins.length} pins for device: ${device.name}`);
    return { pins: device.pins, service: 'device-service' };
  }
}
