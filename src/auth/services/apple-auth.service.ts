import { Injectable, UnauthorizedException, Logger } from '@nestjs/common';
import { ConfigService } from '@nestjs/config';
import appleSignin from 'apple-signin-auth';

/**
 * Apple Auth Service
 * Handles Apple Identity Token verification
 */
@Injectable()
export class AppleAuthService {
  private readonly logger = new Logger(AppleAuthService.name);
  private readonly appleClientId: string;

  constructor(private configService: ConfigService) {
    this.appleClientId = this.configService.get<string>('auth.apple.clientId') || '';
  }

  /**
   * Verify Apple Identity Token
   * @param identityToken - Identity Token from Apple Sign-In on mobile
   * @returns Verified token payload with user info
   */
  async verifyIdentityToken(identityToken: string): Promise<{
    email: string | null;
    socialId: string;
  }> {
    try {
      // Verify the token with Apple
      const appleIdTokenClaims = await appleSignin.verifyIdToken(identityToken, {
        audience: this.appleClientId,
        ignoreExpiration: false,
      });

      if (!appleIdTokenClaims || !appleIdTokenClaims.sub) {
        throw new UnauthorizedException('Invalid Apple token payload');
      }

      this.logger.log(`Apple token verified for user: ${appleIdTokenClaims.email || 'hidden'}`);

      // Extract user information
      // Note: Apple may hide the email (email will be undefined)
      // Name is NOT in the token - it comes separately in the "user" object on first login
      return {
        email: appleIdTokenClaims.email || null, // May be null if user chose to hide email
        socialId: appleIdTokenClaims.sub, // Apple User ID (unique identifier)
      };
    } catch (error) {
      this.logger.error('Apple token verification failed:', error);
      throw new UnauthorizedException('Invalid or expired Apple token');
    }
  }

  /**
   * Check if Apple authentication is configured
   */
  isConfigured(): boolean {
    return !!this.appleClientId && this.appleClientId !== '';
  }
}
