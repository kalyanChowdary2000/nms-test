import { Prop, Schema, SchemaFactory } from '@nestjs/mongoose';
import { Document } from 'mongoose';

export type DeviceDocument = Device & Document;

@Schema({ timestamps: true })
export class DevicePin {
  @Prop({ required: true })
  pinNumber: number;

  @Prop()
  adcValue?: number;

  @Prop()
  gpioValue?: number;

  @Prop({ default: 'input' })
  mode: string; // 'input' or 'output'
}

const DevicePinSchema = SchemaFactory.createForClass(DevicePin);

@Schema({ timestamps: true })
export class Device {
  @Prop({ required: true })
  name: string;

  @Prop()
  type: string;

  @Prop({ default: 'inactive' })
  status: string;

  @Prop({ type: [DevicePinSchema], default: [] })
  pins: DevicePin[];

  @Prop()
  description?: string;
}

export const DeviceSchema = SchemaFactory.createForClass(Device);

