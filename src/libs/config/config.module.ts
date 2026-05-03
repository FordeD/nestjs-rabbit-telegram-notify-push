import { Module } from '@nestjs/common';
import { ConfigModule as NestConfigModule } from '@nestjs/config';
import { getAppConfig } from './app-config';

@Module({
  imports: [
    NestConfigModule.forRoot({
      isGlobal: true,
      validate: () => getAppConfig(),
    }),
  ],
})
export class ConfigModule {}
