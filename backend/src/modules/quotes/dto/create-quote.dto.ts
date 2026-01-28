import { ApiProperty } from '@nestjs/swagger';
import { IsString, IsNumber, Min, Max, IsNotEmpty } from 'class-validator';

export class CreateQuoteDto {
  @ApiProperty({
    description: 'Property address',
    example: '123 Solar Street, Austin, TX 78701',
  })
  @IsString()
  @IsNotEmpty({ message: 'Address is required' })
  address: string;

  @ApiProperty({
    description: 'Monthly energy consumption in kilowatt-hours (kWh)',
    example: 450,
    minimum: 1,
  })
  @IsNumber()
  @Min(1, { message: 'Monthly consumption must be at least 1 kWh' })
  monthlyConsumptionKwh: number;

  @ApiProperty({
    description: 'System size in kilowatts (kW)',
    example: 5,
    minimum: 1,
    maximum: 50,
  })
  @IsNumber()
  @Min(1, { message: 'System size must be at least 1 kW' })
  @Max(50, { message: 'System size cannot exceed 50 kW' })
  systemSizeKw: number;

  @ApiProperty({
    description: 'Down payment amount',
    example: 1000,
    minimum: 0,
    default: 0,
  })
  @IsNumber()
  @Min(0, { message: 'Down payment cannot be negative' })
  downPayment: number;
}
