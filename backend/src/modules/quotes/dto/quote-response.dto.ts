import { ApiProperty } from '@nestjs/swagger';
import { RiskBand } from '@prisma/client';
import { FinancingOfferDto } from '../../pricing/dto';

export class QuoteResponseDto {
  @ApiProperty({
    description: 'Quote unique identifier',
    example: '123e4567-e89b-12d3-a456-426614174000',
  })
  id: string;

  @ApiProperty({
    description: 'User ID who created the quote',
    example: '123e4567-e89b-12d3-a456-426614174000',
  })
  userId: string;

  @ApiProperty({
    description: 'Property address',
    example: '123 Solar Street, Austin, TX 78701',
  })
  address: string;

  @ApiProperty({
    description: 'Monthly energy consumption in kWh',
    example: 450,
  })
  monthlyConsumptionKwh: number;

  @ApiProperty({
    description: 'System size in kW',
    example: 5,
  })
  systemSizeKw: number;

  @ApiProperty({
    description: 'Down payment amount',
    example: 1000,
  })
  downPayment: number;

  @ApiProperty({
    description: 'Total system price',
    example: 6000,
  })
  systemPrice: number;

  @ApiProperty({
    description: 'Principal amount (system price minus down payment)',
    example: 5000,
  })
  principalAmount: number;

  @ApiProperty({
    description: 'Risk band based on consumption and system size',
    enum: RiskBand,
    example: RiskBand.A,
  })
  riskBand: RiskBand;

  @ApiProperty({
    description: 'Financing offers (5, 10, 15 year terms)',
    type: [FinancingOfferDto],
  })
  offers: FinancingOfferDto[];

  @ApiProperty({
    description: 'Quote creation timestamp',
    example: '2024-01-01T00:00:00.000Z',
  })
  createdAt: Date;

  @ApiProperty({
    description: 'Soft delete timestamp (null if active)',
    example: null,
    required: false,
  })
  deletedAt: Date | null;
}
