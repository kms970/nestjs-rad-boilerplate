import { IsString, IsNotEmpty, IsOptional, ValidateNested } from 'class-validator';
import { ApiProperty, ApiPropertyOptional } from '@nestjs/swagger';
import { Type } from 'class-transformer';

/**
 * Apple User Info DTO
 * Apple only sends this on the FIRST login
 */
export class AppleUserInfoDto {
  @ApiPropertyOptional({
    example: 'John',
    description: 'First name (only sent on first login)',
  })
  @IsOptional()
  @IsString()
  firstName?: string;

  @ApiPropertyOptional({
    example: 'Doe',
    description: 'Last name (only sent on first login)',
  })
  @IsOptional()
  @IsString()
  lastName?: string;
}

/**
 * Apple Login DTO
 * Payload for Apple Sign-In from React Native
 */
export class AppleLoginDto {
  @ApiProperty({
    example: 'eyJraWQiOiJlWGF1bm1MIiwiYWxnIjoiUlMyNTYifQ...',
    description: 'Apple Identity Token received from Apple Sign-In on mobile',
  })
  @IsString()
  @IsNotEmpty()
  identityToken!: string;

  @ApiPropertyOptional({
    type: AppleUserInfoDto,
    description: 'User info (only provided on first login by Apple)',
  })
  @IsOptional()
  @ValidateNested()
  @Type(() => AppleUserInfoDto)
  user?: AppleUserInfoDto;
}
