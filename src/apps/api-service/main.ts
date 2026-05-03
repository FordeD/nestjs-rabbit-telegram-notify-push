import { ValidationPipe } from '@nestjs/common';
import { NestFactory } from '@nestjs/core';
import { DocumentBuilder, SwaggerModule } from '@nestjs/swagger';
import { getAppConfig } from 'src/libs/config/app-config';
import { ApiServiceModule } from './api-service.module';

async function bootstrap(): Promise<void> {
  const app = await NestFactory.create(ApiServiceModule);

  app.useGlobalPipes(
    new ValidationPipe({
      whitelist: true,
      forbidNonWhitelisted: true,
      transform: true,
    }),
  );

  const swaggerConfig = new DocumentBuilder()
    .setTitle('Notification API Service')
    .setDescription('HTTP producer for notification events')
    .setVersion('1.0.0')
    .build();
  SwaggerModule.setup('docs', app, SwaggerModule.createDocument(app, swaggerConfig));

  await app.listen(getAppConfig().apiPort);
}

void bootstrap();
