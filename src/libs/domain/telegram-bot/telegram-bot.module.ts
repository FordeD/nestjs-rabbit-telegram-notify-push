import { Module } from '@nestjs/common';
import { RepositoryModule } from 'src/libs/repository/repository.module';
import { TelegramBotService } from './telegram-bot.service';

@Module({
  imports: [RepositoryModule],
  providers: [TelegramBotService],
})
export class TelegramBotModule {}
