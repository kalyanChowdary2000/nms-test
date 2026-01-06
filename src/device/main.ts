import { NestFactory } from '@nestjs/core';
import { MicroserviceOptions, Transport } from '@nestjs/microservices';
import { DeviceModule } from './device.module';

async function bootstrap() {
  const app = await NestFactory.createMicroservice<MicroserviceOptions>(
    DeviceModule,
    {
      transport: Transport.NATS,
      options: {
        servers: [process.env.NATS_URL || 'nats://nms_communication:4222'],
      },
    },
  );

  await app.listen();
  console.log('Device microservice is listening on NATS');
}

bootstrap();

