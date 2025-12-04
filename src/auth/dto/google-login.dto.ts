import { IsString, IsNotEmpty } from 'class-validator';
import { ApiProperty } from '@nestjs/swagger';

/**
 * Google Login DTO
 * Payload for Google Sign-In from React Native
 */
export class GoogleLoginDto {
  @ApiProperty({
    example: 'eyJhbGciOiJSUzI1NiIsImtpZCI6IjY4MGE1ZjEzMT...',
    description: 'Google ID Token received from Google Sign-In on mobile',
  })
  @IsString()
  @IsNotEmpty()
  idToken!: string;
}
