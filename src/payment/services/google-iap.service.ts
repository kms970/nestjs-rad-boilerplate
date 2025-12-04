import { Injectable, Logger, BadRequestException } from '@nestjs/common';
import { ConfigService } from '@nestjs/config';
import { google } from 'googleapis';

@Injectable()
export class GoogleIapService {
  private readonly logger = new Logger(GoogleIapService.name);
  private readonly androidPublisher;

  constructor(private configService: ConfigService) {
    const serviceAccountPath = this.configService.get<string>('payment.google.serviceAccountPath');

    if (serviceAccountPath) {
      const auth = new google.auth.GoogleAuth({
        keyFile: serviceAccountPath,
        scopes: ['https://www.googleapis.com/auth/androidpublisher'],
      });

      this.androidPublisher = google.androidpublisher({
        version: 'v3',
        auth,
      });
    }
  }

  async verifyPurchase(
    packageName: string,
    productId: string,
    purchaseToken: string,
  ): Promise<{
    orderId: string;
    productId: string;
    purchaseState: number;
  }> {
    try {
      if (!this.androidPublisher) {
        throw new BadRequestException('Google Play verification not configured');
      }

      const response = await this.androidPublisher.purchases.products.get({
        packageName,
        productId,
        token: purchaseToken,
      });

      const purchase = response.data;

      if (!purchase || purchase.purchaseState !== 0) {
        throw new BadRequestException('Invalid or unpurchased item');
      }

      this.logger.log(`Google purchase verified: ${purchase.orderId}`);

      return {
        orderId: purchase.orderId || purchaseToken,
        productId,
        purchaseState: purchase.purchaseState || 0,
      };
    } catch (error) {
      this.logger.error('Google purchase verification failed:', error);
      throw new BadRequestException('Failed to verify Google purchase');
    }
  }
}
