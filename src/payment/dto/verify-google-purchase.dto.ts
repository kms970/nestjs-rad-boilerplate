import { IsString, IsNotEmpty } from 'class-validator';
import { ApiProperty } from '@nestjs/swagger';

export class VerifyGooglePurchaseDto {
  @ApiProperty({
    example: 'com.yourapp.premium',
    description: 'Product ID from Google Play Console',
  })
  @IsString()
  @IsNotEmpty()
  productId!: string;

  @ApiProperty({
    example: 'GPA.1234-5678-9012-34567',
    description: 'Purchase token from Google Play',
  })
  @IsString()
  @IsNotEmpty()
  purchaseToken!: string;

  @ApiProperty({
    example: 'eyJvcmRlcklkIjoi...',
    description: 'Purchase receipt data',
  })
  @IsString()
  @IsNotEmpty()
  receiptData!: string;
}
