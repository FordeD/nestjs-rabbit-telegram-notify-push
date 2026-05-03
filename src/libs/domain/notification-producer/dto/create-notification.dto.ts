import { ApiProperty, ApiPropertyOptional } from '@nestjs/swagger';
import { IsOptional, IsString, IsUUID, MinLength } from 'class-validator';

export class CreateNotificationDto {
  @ApiPropertyOptional({
    description: 'Client supplied idempotency key. UUID is generated when omitted.',
    example: '13d6f414-699d-4a63-8800-f109c5c1df3c',
  })
  @IsOptional()
  @IsUUID()
  eventId?: string;

  @ApiPropertyOptional({
    description: 'Telegram chat id. When omitted, notification is broadcast to known bot users.',
    example: '123456789',
  })
  @IsOptional()
  @IsString()
  recipient?: string;

  @ApiProperty({
    description: 'Notification text for Telegram.',
    example: 'Order #42 is ready',
  })
  @IsString()
  @MinLength(1)
  message: string;
}
