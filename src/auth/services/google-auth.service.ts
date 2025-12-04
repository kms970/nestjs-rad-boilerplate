import { Injectable, UnauthorizedException, Logger } from '@nestjs/common';
import { ConfigService } from '@nestjs/config';
import { OAuth2Client, TokenPayload } from 'google-auth-library';

/**
 * Google Auth Service
 * Handles Google ID Token verification
 */
@Injectable()
export class GoogleAuthService {
  private readonly logger = new Logger(GoogleAuthService.name);
  private readonly client: OAuth2Client;
  private readonly googleClientId: string;

  constructor(private configService: ConfigService) {
    this.googleClientId = this.configService.get<string>('auth.google.clientId') || '';
    this.client = new OAuth2Client(this.googleClientId);
  }

  /**
   * Verify Google ID Token
   * @param idToken - ID Token from Google Sign-In on mobile
   * @returns Verified token payload with user info
   */
  async verifyIdToken(idToken: string): Promise<{
    email: string | null;
    socialId: string;
    firstName: string | null;
    lastName: string | null;
    profilePicture: string | null;
  }> {
    try {
      // Verify the token with Google
      const ticket = await this.client.verifyIdToken({
        idToken,
        audience: this.googleClientId,
      });

      const payload: TokenPayload | undefined = ticket.getPayload();

      if (!payload || !payload.sub) {
        throw new UnauthorizedException('Invalid Google token payload');
      }

      this.logger.log(`Google token verified for user: ${payload.email}`);

      // Extract user information
      return {
        email: payload.email || null,
        socialId: payload.sub, // Google User ID (unique identifier)
        firstName: payload.given_name || null,
        lastName: payload.family_name || null,
        profilePicture: payload.picture || null,
      };
    } catch (error) {
      this.logger.error('Google token verification failed:', error);
      throw new UnauthorizedException('Invalid or expired Google token');
    }
  }

  /**
   * Check if Google authentication is configured
   */
  isConfigured(): boolean {
    return !!this.googleClientId && this.googleClientId !== '';
  }
}
