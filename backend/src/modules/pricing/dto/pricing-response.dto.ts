import { ApiProperty } from '@nestjs/swagger';
import { RiskBand } from '@prisma/client';

export class FinancingOfferDto {
  @ApiProperty({
    description: 'Loan term in years',
    example: 10,
  })
  termYears: number;

  @ApiProperty({
    description: 'Annual Percentage Rate (decimal)',
    example: 0.069,
  })
  apr: number;

  @ApiProperty({
    description: 'Principal amount (system price minus down payment)',
    example: 5000,
  })
  principalUsed: number;

  @ApiProperty({
    description: 'Monthly payment amount',
    example: 115.32,
  })
  monthlyPayment: number;
}

export class PricingResponseDto {
  @ApiProperty({
    description: 'Total system price (systemSizeKw * 1200)',
    example: 6000,
  })
  systemPrice: number;

  @ApiProperty({
    description: 'Risk band based on consumption and system size',
    enum: RiskBand,
    example: RiskBand.A,
  })
  riskBand: RiskBand;

  @ApiProperty({
    description: 'List of available financing offers (5, 10, 15 year terms)',
    type: [FinancingOfferDto],
  })
  offers: FinancingOfferDto[];
}
