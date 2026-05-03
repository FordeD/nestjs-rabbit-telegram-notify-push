import { Body, Controller, HttpCode, HttpStatus, Post } from '@nestjs/common';
import { ApiConflictResponse, ApiCreatedResponse, ApiOperation, ApiTags } from '@nestjs/swagger';
import { CreateNotificationDto } from 'src/libs/domain/notification-producer/dto/create-notification.dto';
import { NotificationResponseDto } from 'src/libs/domain/notification-producer/dto/notification-response.dto';
import { NotificationProducerService } from 'src/libs/domain/notification-producer/notification-producer.service';

@ApiTags('notifications')
@Controller('notifications')
export class NotificationController {
  constructor(private readonly producer: NotificationProducerService) {}

  @Post()
  @HttpCode(HttpStatus.CREATED)
  @ApiOperation({
    summary: 'Publish notification event to RabbitMQ'
  })
  @ApiCreatedResponse({
    type: NotificationResponseDto
  })
  @ApiConflictResponse({
    description: 'Idempotency key already exists with another payload'
  })
  create(@Body() dto: CreateNotificationDto): Promise<NotificationResponseDto> {
    return this.producer.create(dto);
  }
}
