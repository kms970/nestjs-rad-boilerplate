import { Injectable, Logger, ConflictException } from '@nestjs/common';
import { PrismaService } from '../common/services/prisma.service';
import { GoogleIapService } from './services/google-iap.service';
import { AppleIapService } from './services/apple-iap.service';
import { VerifyGooglePurchaseDto } from './dto/verify-google-purchase.dto';
import { VerifyApplePurchaseDto } from './dto/verify-apple-purchase.dto';
import { PaymentResponseDto } from './dto/payment-response.dto';
import { ConfigService } from '@nestjs/config';

@Injectable()
export class PaymentService {
  private readonly logger = new Logger(PaymentService.name);

  constructor(
    private prisma: PrismaService,
    private googleIapService: GoogleIapService,
    private appleIapService: AppleIapService,
    private configService: ConfigService,
  ) {}

  async verifyGooglePurchase(
    userId: string,
    dto: VerifyGooglePurchaseDto,
  ): Promise<PaymentResponseDto> {
    const packageName = this.configService.get<string>('payment.google.packageName') || '';

    const verified = await this.googleIapService.verifyPurchase(
      packageName,
      dto.productId,
      dto.purchaseToken,
    );

    const existing = await this.prisma.payment.findUnique({
      where: { transactionId: verified.orderId },
    });

    if (existing) {
      throw new ConflictException('Purchase already processed');
    }

    const payment = await this.prisma.payment.create({
      data: {
        userId,
        platform: 'GOOGLE',
        productId: dto.productId,
        transactionId: verified.orderId,
        purchaseToken: dto.purchaseToken,
        receiptData: dto.receiptData,
      },
    });

    await this.prisma.user.update({
      where: { id: userId },
      data: { isPro: true },
    });

    this.logger.log(`User ${userId} upgraded to Pro via Google Play`);

    return {
      id: payment.id,
      userId: payment.userId,
      platform: payment.platform,
      productId: payment.productId,
      transactionId: payment.transactionId,
      isPro: true,
      verifiedAt: payment.verifiedAt,
    };
  }

  async verifyApplePurchase(
    userId: string,
    dto: VerifyApplePurchaseDto,
  ): Promise<PaymentResponseDto> {
    const verified = await this.appleIapService.verifyPurchase(dto.receiptData, dto.productId);

    const existing = await this.prisma.payment.findUnique({
      where: { transactionId: verified.transactionId },
    });

    if (existing) {
      throw new ConflictException('Purchase already processed');
    }

    const payment = await this.prisma.payment.create({
      data: {
        userId,
        platform: 'APPLE',
        productId: dto.productId,
        transactionId: verified.transactionId,
        receiptData: dto.receiptData,
      },
    });

    await this.prisma.user.update({
      where: { id: userId },
      data: { isPro: true },
    });

    this.logger.log(`User ${userId} upgraded to Pro via App Store`);

    return {
      id: payment.id,
      userId: payment.userId,
      platform: payment.platform,
      productId: payment.productId,
      transactionId: payment.transactionId,
      isPro: true,
      verifiedAt: payment.verifiedAt,
    };
  }

  async getUserPayments(userId: string) {
    return this.prisma.payment.findMany({
      where: { userId },
      orderBy: { verifiedAt: 'desc' },
    });
  }
}
