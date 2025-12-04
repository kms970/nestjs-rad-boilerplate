import { Module } from '@nestjs/common';
import { PaymentController } from './payment.controller';
import { PaymentService } from './payment.service';
import { GoogleIapService } from './services/google-iap.service';
import { AppleIapService } from './services/apple-iap.service';

@Module({
  controllers: [PaymentController],
  providers: [PaymentService, GoogleIapService, AppleIapService],
  exports: [PaymentService],
})
export class PaymentModule {}
