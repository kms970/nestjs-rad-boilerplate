import { ApiProperty } from '@nestjs/swagger';
import { PaymentPlatform } from '@prisma/client';

export class PaymentResponseDto {
  @ApiProperty()
  id!: string;

  @ApiProperty()
  userId!: string;

  @ApiProperty({ enum: PaymentPlatform })
  platform!: PaymentPlatform;

  @ApiProperty()
  productId!: string;

  @ApiProperty()
  transactionId!: string;

  @ApiProperty()
  isPro!: boolean;

  @ApiProperty()
  verifiedAt!: Date;
}
