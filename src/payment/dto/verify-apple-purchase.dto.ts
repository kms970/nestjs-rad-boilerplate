import { IsString, IsNotEmpty } from 'class-validator';
import { ApiProperty } from '@nestjs/swagger';

export class VerifyApplePurchaseDto {
  @ApiProperty({
    example: 'com.yourapp.premium',
    description: 'Product ID from App Store Connect',
  })
  @IsString()
  @IsNotEmpty()
  productId!: string;

  @ApiProperty({
    example: 'ewoJInNpZ25hdHVyZSIgPSAi...',
    description: 'Base64 encoded receipt data from App Store',
  })
  @IsString()
  @IsNotEmpty()
  receiptData!: string;
}
