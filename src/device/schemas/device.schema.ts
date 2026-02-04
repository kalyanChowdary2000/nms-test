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

@Schema({ _id: false, timestamps: false })
export class PinSnapshot {
  @Prop({ required: true })
  pinNumber: number;

  @Prop()
  adcValue?: number;

  @Prop()
  gpioValue?: number;

  @Prop()
  mode?: string;
}

const PinSnapshotSchema = SchemaFactory.createForClass(PinSnapshot);

@Schema({ _id: false, timestamps: false })
export class PinHistoryEntry {
  @Prop({ type: [PinSnapshotSchema], required: true })
  pins: PinSnapshot[];

  @Prop({ required: true, default: Date.now })
  timestamp: Date;
}

const PinHistoryEntrySchema = SchemaFactory.createForClass(PinHistoryEntry);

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

  @Prop({ type: [PinHistoryEntrySchema], default: [] })
  pinHistory: PinHistoryEntry[];

  @Prop()
  description?: string;
}

export const DeviceSchema = SchemaFactory.createForClass(Device);

