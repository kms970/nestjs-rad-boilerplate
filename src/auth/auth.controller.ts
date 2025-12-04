import { Controller, Post, Body, HttpCode, HttpStatus, UseGuards, Get } from '@nestjs/common';
import { ApiTags, ApiOperation, ApiResponse, ApiBearerAuth } from '@nestjs/swagger';
import { AuthService } from './auth.service';
import { GoogleLoginDto } from './dto/google-login.dto';
import { AppleLoginDto } from './dto/apple-login.dto';
import { RefreshTokenDto } from './dto/refresh-token.dto';
import { SocialAuthResponseDto } from './dto/social-auth-response.dto';
import { Public } from '../common/decorators/public.decorator';
import { CurrentUser } from '../common/decorators/current-user.decorator';
import { JwtAuthGuard } from '../common/guards/jwt-auth.guard';
import { AuthGuard } from '@nestjs/passport';

/**
 * Auth Controller
 * Handles Google & Apple social authentication endpoints
 */
@ApiTags('Authentication')
@Controller('auth')
export class AuthController {
  constructor(private readonly authService: AuthService) {}

  /**
   * Google Sign-In
   * Mobile app sends Google ID token
   */
  @Public()
  @Post('google')
  @HttpCode(HttpStatus.OK)
  @ApiOperation({
    summary: 'Login with Google',
    description: 'Authenticate user with Google ID token from React Native Google Sign-In',
  })
  @ApiResponse({
    status: 200,
    description: 'User successfully authenticated with Google',
    type: SocialAuthResponseDto,
  })
  @ApiResponse({
    status: 401,
    description: 'Invalid or expired Google token',
  })
  async loginWithGoogle(@Body() googleLoginDto: GoogleLoginDto): Promise<SocialAuthResponseDto> {
    return this.authService.loginWithGoogle(googleLoginDto);
  }

  /**
   * Apple Sign-In
   * Mobile app sends Apple Identity token
   */
  @Public()
  @Post('apple')
  @HttpCode(HttpStatus.OK)
  @ApiOperation({
    summary: 'Login with Apple',
    description:
      'Authenticate user with Apple Identity token from React Native Apple Authentication. Note: User info (name) is only sent on the FIRST login.',
  })
  @ApiResponse({
    status: 200,
    description: 'User successfully authenticated with Apple',
    type: SocialAuthResponseDto,
  })
  @ApiResponse({
    status: 401,
    description: 'Invalid or expired Apple token',
  })
  async loginWithApple(@Body() appleLoginDto: AppleLoginDto): Promise<SocialAuthResponseDto> {
    return this.authService.loginWithApple(appleLoginDto);
  }

  /**
   * Refresh Access Token
   * Exchange refresh token for new access/refresh token pair
   */
  @Public()
  @Post('refresh')
  @HttpCode(HttpStatus.OK)
  @UseGuards(AuthGuard('jwt-refresh'))
  @ApiOperation({
    summary: 'Refresh access token',
    description: 'Exchange refresh token for a new access/refresh token pair',
  })
  @ApiResponse({
    status: 200,
    description: 'Token successfully refreshed',
  })
  @ApiResponse({
    status: 401,
    description: 'Invalid or expired refresh token',
  })
  async refresh(
    @Body() refreshTokenDto: RefreshTokenDto,
    @CurrentUser('sub') userId: string,
  ): Promise<{ accessToken: string; refreshToken: string }> {
    return this.authService.refresh(userId);
  }

  /**
   * Logout
   * Invalidate refresh token
   */
  @Post('logout')
  @HttpCode(HttpStatus.OK)
  @UseGuards(JwtAuthGuard)
  @ApiBearerAuth()
  @ApiOperation({
    summary: 'Logout user',
    description: 'Invalidate refresh token and logout user',
  })
  @ApiResponse({
    status: 200,
    description: 'User successfully logged out',
  })
  async logout(@Body() refreshTokenDto: RefreshTokenDto): Promise<{ message: string }> {
    await this.authService.logout(refreshTokenDto.refreshToken);
    return { message: 'Logged out successfully' };
  }

  /**
   * Get Current User Profile
   * Returns authenticated user information
   */
  @Get('me')
  @UseGuards(JwtAuthGuard)
  @ApiBearerAuth()
  @ApiOperation({
    summary: 'Get current user profile',
    description: 'Returns the authenticated user information',
  })
  @ApiResponse({
    status: 200,
    description: 'User profile retrieved',
  })
  @ApiResponse({
    status: 401,
    description: 'Unauthorized',
  })
  async getProfile(@CurrentUser() user: { sub: string; email: string; role: string }) {
    return user;
  }
}
