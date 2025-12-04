import { Controller, Post, Get, Body, UseGuards } from '@nestjs/common';
import { ApiTags, ApiOperation, ApiResponse, ApiBearerAuth } from '@nestjs/swagger';
import { PaymentService } from './payment.service';
import { VerifyGooglePurchaseDto } from './dto/verify-google-purchase.dto';
import { VerifyApplePurchaseDto } from './dto/verify-apple-purchase.dto';
import { PaymentResponseDto } from './dto/payment-response.dto';
import { JwtAuthGuard } from '../common/guards/jwt-auth.guard';
import { CurrentUser } from '../common/decorators/current-user.decorator';

@ApiTags('Payments')
@Controller('payments')
@UseGuards(JwtAuthGuard)
@ApiBearerAuth()
export class PaymentController {
  constructor(private readonly paymentService: PaymentService) {}

  @Post('verify/google')
  @ApiOperation({
    summary: 'Verify Google Play purchase',
    description: 'Verify one-time IAP from Google Play and unlock Pro status',
  })
  @ApiResponse({
    status: 201,
    description: 'Purchase verified and Pro status activated',
    type: PaymentResponseDto,
  })
  @ApiResponse({ status: 400, description: 'Invalid purchase or verification failed' })
  @ApiResponse({ status: 409, description: 'Purchase already processed' })
  async verifyGooglePurchase(
    @CurrentUser('sub') userId: string,
    @Body() dto: VerifyGooglePurchaseDto,
  ): Promise<PaymentResponseDto> {
    return this.paymentService.verifyGooglePurchase(userId, dto);
  }

  @Post('verify/apple')
  @ApiOperation({
    summary: 'Verify Apple App Store purchase',
    description: 'Verify one-time IAP from App Store and unlock Pro status',
  })
  @ApiResponse({
    status: 201,
    description: 'Purchase verified and Pro status activated',
    type: PaymentResponseDto,
  })
  @ApiResponse({ status: 400, description: 'Invalid purchase or verification failed' })
  @ApiResponse({ status: 409, description: 'Purchase already processed' })
  async verifyApplePurchase(
    @CurrentUser('sub') userId: string,
    @Body() dto: VerifyApplePurchaseDto,
  ): Promise<PaymentResponseDto> {
    return this.paymentService.verifyApplePurchase(userId, dto);
  }

  @Get('history')
  @ApiOperation({ summary: 'Get user payment history' })
  @ApiResponse({ status: 200, description: 'Payment history retrieved' })
  async getPaymentHistory(@CurrentUser('sub') userId: string) {
    return this.paymentService.getUserPayments(userId);
  }
}
