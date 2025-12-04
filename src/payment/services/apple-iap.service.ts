import { Injectable, Logger, BadRequestException } from '@nestjs/common';
import { ConfigService } from '@nestjs/config';
import fetch from 'node-fetch';

interface AppleVerifyResponse {
  status: number;
  receipt?: {
    in_app?: Array<{
      transaction_id: string;
      product_id: string;
      purchase_date_ms: string;
    }>;
  };
  latest_receipt_info?: Array<{
    transaction_id: string;
    product_id: string;
    purchase_date_ms: string;
  }>;
}

@Injectable()
export class AppleIapService {
  private readonly logger = new Logger(AppleIapService.name);
  private readonly sharedSecret: string;
  private readonly productionUrl = 'https://buy.itunes.apple.com/verifyReceipt';
  private readonly sandboxUrl = 'https://sandbox.itunes.apple.com/verifyReceipt';

  constructor(private configService: ConfigService) {
    this.sharedSecret = this.configService.get<string>('payment.apple.sharedSecret') || '';
  }

  async verifyPurchase(
    receiptData: string,
    productId: string,
  ): Promise<{
    transactionId: string;
    productId: string;
  }> {
    try {
      if (!this.sharedSecret) {
        throw new BadRequestException('Apple IAP verification not configured');
      }

      let response = await this.verifyWithApple(this.productionUrl, receiptData);

      if (response.status === 21007) {
        this.logger.log('Sandbox receipt detected, retrying with sandbox URL');
        response = await this.verifyWithApple(this.sandboxUrl, receiptData);
      }

      if (response.status !== 0) {
        throw new BadRequestException(`Apple verification failed with status: ${response.status}`);
      }

      const purchases = response.latest_receipt_info || response.receipt?.in_app || [];
      const purchase = purchases.find((p) => p.product_id === productId);

      if (!purchase) {
        throw new BadRequestException('Product not found in receipt');
      }

      this.logger.log(`Apple purchase verified: ${purchase.transaction_id}`);

      return {
        transactionId: purchase.transaction_id,
        productId: purchase.product_id,
      };
    } catch (error) {
      this.logger.error('Apple purchase verification failed:', error);
      if (error instanceof BadRequestException) {
        throw error;
      }
      throw new BadRequestException('Failed to verify Apple purchase');
    }
  }

  private async verifyWithApple(url: string, receiptData: string): Promise<AppleVerifyResponse> {
    const response = await fetch(url, {
      method: 'POST',
      headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify({
        'receipt-data': receiptData,
        password: this.sharedSecret,
        'exclude-old-transactions': true,
      }),
    });

    return response.json() as Promise<AppleVerifyResponse>;
  }
}
