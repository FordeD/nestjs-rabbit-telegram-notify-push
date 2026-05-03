import { ApiProperty } from '@nestjs/swagger';

export class NotificationResponseDto {
  @ApiProperty({ example: '13d6f414-699d-4a63-8800-f109c5c1df3c' })
  eventId: string;

  @ApiProperty({ example: 'PENDING' })
  status: string;
}
