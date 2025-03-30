import { ApiProperty } from '@nestjs/swagger';

export class UpdateSessionDTO {
  @ApiProperty()
  userId: string;

  @ApiProperty()
  lastLoginAt: Date;

  @ApiProperty()
  ipAddress: string;
}
