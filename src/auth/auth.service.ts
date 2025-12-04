import { Injectable, Logger } from '@nestjs/common';
import { ConfigService } from '@nestjs/config';
import { JwtService } from '@nestjs/jwt';
import { SocialProvider, Role } from '@prisma/client';
import { PrismaService } from '../common/services/prisma.service';
import { GoogleAuthService } from './services/google-auth.service';
import { AppleAuthService } from './services/apple-auth.service';
import { GoogleLoginDto } from './dto/google-login.dto';
import { AppleLoginDto } from './dto/apple-login.dto';
import { SocialAuthResponseDto } from './dto/social-auth-response.dto';

/**
 * Auth Service
 * Handles social authentication (Google & Apple) and JWT token management
 */
@Injectable()
export class AuthService {
  private readonly logger = new Logger(AuthService.name);

  constructor(
    private prisma: PrismaService,
    private jwtService: JwtService,
    private configService: ConfigService,
    private googleAuthService: GoogleAuthService,
    private appleAuthService: AppleAuthService,
  ) {}

  /**
   * Google Sign-In
   * Verifies Google ID token and creates/updates user
   */
  async loginWithGoogle(googleLoginDto: GoogleLoginDto): Promise<SocialAuthResponseDto> {
    const { idToken } = googleLoginDto;

    // Step 1: Verify token with Google
    const googleUser = await this.googleAuthService.verifyIdToken(idToken);

    // Step 2: Find or Create user
    const { user, isNewUser } = await this.findOrCreateUser({
      socialProvider: SocialProvider.GOOGLE,
      socialId: googleUser.socialId,
      email: googleUser.email,
      firstName: googleUser.firstName,
      lastName: googleUser.lastName,
      profilePicture: googleUser.profilePicture,
    });

    this.logger.log(`Google login: ${user.email || user.id} (new: ${isNewUser})`);

    // Step 3: Generate JWT tokens for app session
    const tokens = await this.generateTokens(user.id, user.email, user.role);

    return {
      ...tokens,
      user: {
        id: user.id,
        email: user.email,
        socialProvider: user.socialProvider,
        firstName: user.firstName,
        lastName: user.lastName,
        profilePicture: user.profilePicture,
        role: user.role,
        isNewUser,
      },
    };
  }

  /**
   * Apple Sign-In
   * Verifies Apple Identity token and creates/updates user
   */
  async loginWithApple(appleLoginDto: AppleLoginDto): Promise<SocialAuthResponseDto> {
    const { identityToken, user: appleUserInfo } = appleLoginDto;

    // Step 1: Verify token with Apple
    const appleUser = await this.appleAuthService.verifyIdentityToken(identityToken);

    // Step 2: Find or Create user
    // Note: Apple only sends name on the FIRST login in the "user" object
    const { user, isNewUser } = await this.findOrCreateUser({
      socialProvider: SocialProvider.APPLE,
      socialId: appleUser.socialId,
      email: appleUser.email, // May be null if user chose to hide email
      firstName: appleUserInfo?.firstName || null,
      lastName: appleUserInfo?.lastName || null,
      profilePicture: null, // Apple doesn't provide profile pictures
    });

    this.logger.log(`Apple login: ${user.email || user.id} (new: ${isNewUser})`);

    // Step 3: Generate JWT tokens for app session
    const tokens = await this.generateTokens(user.id, user.email, user.role);

    return {
      ...tokens,
      user: {
        id: user.id,
        email: user.email,
        socialProvider: user.socialProvider,
        firstName: user.firstName,
        lastName: user.lastName,
        profilePicture: user.profilePicture,
        role: user.role,
        isNewUser,
      },
    };
  }

  /**
   * Refresh access token
   */
  async refresh(userId: string): Promise<{ accessToken: string; refreshToken: string }> {
    const user = await this.prisma.user.findUnique({
      where: { id: userId },
    });

    if (!user || !user.isActive) {
      throw new Error('User not found or inactive');
    }

    this.logger.log(`Token refreshed for user: ${user.email || user.id}`);

    return this.generateTokens(user.id, user.email, user.role);
  }

  /**
   * Logout user (invalidate refresh token)
   */
  async logout(refreshToken: string): Promise<void> {
    await this.prisma.refreshToken.deleteMany({
      where: { token: refreshToken },
    });

    this.logger.log('User logged out');
  }

  /**
   * Find existing user or create new one
   * This implements the "Find-or-Create" pattern for social auth
   */
  private async findOrCreateUser(data: {
    socialProvider: SocialProvider;
    socialId: string;
    email: string | null;
    firstName: string | null;
    lastName: string | null;
    profilePicture: string | null;
  }): Promise<{
    user: {
      id: string;
      email: string | null;
      socialProvider: SocialProvider;
      firstName: string | null;
      lastName: string | null;
      profilePicture: string | null;
      role: Role;
      isActive: boolean;
    };
    isNewUser: boolean;
  }> {
    const { socialProvider, socialId, email, firstName, lastName, profilePicture } = data;

    // Try to find existing user
    const existingUser = await this.prisma.user.findUnique({
      where: {
        socialProvider_socialId: {
          socialProvider,
          socialId,
        },
      },
    });

    if (existingUser) {
      // Update user info if provided (handles Apple name on subsequent logins)
      if (firstName || lastName || email || profilePicture) {
        const updatedUser = await this.prisma.user.update({
          where: { id: existingUser.id },
          data: {
            ...(email && { email }),
            ...(firstName && { firstName }),
            ...(lastName && { lastName }),
            ...(profilePicture && { profilePicture }),
          },
        });
        return { user: updatedUser, isNewUser: false };
      }
      return { user: existingUser, isNewUser: false };
    }

    // Create new user
    const newUser = await this.prisma.user.create({
      data: {
        socialProvider,
        socialId,
        email,
        firstName,
        lastName,
        profilePicture,
        role: 'USER', // Default role for new users
        isActive: true,
      },
    });

    this.logger.log(`New user created: ${newUser.email || newUser.id} via ${socialProvider}`);

    return { user: newUser, isNewUser: true };
  }

  /**
   * Generate access and refresh tokens
   */
  private async generateTokens(
    userId: string,
    email: string | null,
    role: string,
  ): Promise<{ accessToken: string; refreshToken: string }> {
    const payload = { sub: userId, email: email || userId, role };

    // Generate access token (15 minutes)
    const accessToken = this.jwtService.sign(payload, {
      secret: this.configService.get<string>('jwt.accessSecret'),
      expiresIn: this.configService.get<string>('jwt.accessExpiration'),
    });

    // Generate refresh token (7 days)
    const refreshToken = this.jwtService.sign(payload, {
      secret: this.configService.get<string>('jwt.refreshSecret'),
      expiresIn: this.configService.get<string>('jwt.refreshExpiration'),
    });

    // Calculate expiration date
    const expiresAt = new Date();
    const refreshExpiration = this.configService.get<string>('jwt.refreshExpiration') || '7d';
    const days = parseInt(refreshExpiration.replace('d', ''), 10);
    expiresAt.setDate(expiresAt.getDate() + days);

    // Store refresh token in database
    await this.prisma.refreshToken.create({
      data: {
        token: refreshToken,
        userId,
        expiresAt,
      },
    });

    // Clean up old expired tokens for this user
    await this.prisma.refreshToken.deleteMany({
      where: {
        userId,
        expiresAt: { lt: new Date() },
      },
    });

    return { accessToken, refreshToken };
  }
}
