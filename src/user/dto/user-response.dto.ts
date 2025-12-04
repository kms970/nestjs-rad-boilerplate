import { ApiProperty, ApiPropertyOptional } from '@nestjs/swagger';
import { Role, SocialProvider } from '@prisma/client';

/**
 * User Response DTO
 * User data response (excludes sensitive fields)
 */
export class UserResponseDto {
  @ApiProperty()
  id!: string;

  @ApiPropertyOptional()
  email!: string | null;

  @ApiProperty({ enum: SocialProvider })
  socialProvider!: SocialProvider;

  @ApiProperty()
  socialId!: string;

  @ApiPropertyOptional()
  firstName!: string | null;

  @ApiPropertyOptional()
  lastName!: string | null;

  @ApiPropertyOptional()
  profilePicture!: string | null;

  @ApiProperty({ enum: Role })
  role!: Role;

  @ApiProperty()
  isActive!: boolean;

  @ApiProperty()
  createdAt!: Date;

  @ApiProperty()
  updatedAt!: Date;
}
