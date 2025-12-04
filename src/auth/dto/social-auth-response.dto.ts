import { ApiProperty } from '@nestjs/swagger';
import { Role, SocialProvider } from '@prisma/client';

/**
 * Social Auth Response DTO
 * Response after successful Google/Apple authentication
 */
export class SocialAuthResponseDto {
  @ApiProperty({ description: 'JWT Access Token (15 minutes)' })
  accessToken!: string;

  @ApiProperty({ description: 'JWT Refresh Token (7 days)' })
  refreshToken!: string;

  @ApiProperty({ description: 'User information' })
  user!: {
    id: string;
    email: string | null;
    socialProvider: SocialProvider;
    firstName: string | null;
    lastName: string | null;
    profilePicture: string | null;
    role: Role;
    isNewUser: boolean; // Indicates if this was the first login
  };
}
