import { Controller, Post, Body, UseGuards } from '@nestjs/common';
import {
  ApiTags,
  ApiOperation,
  ApiResponse,
  ApiBearerAuth,
} from '@nestjs/swagger';
import { PricingService } from './pricing.service';
import { CalculatePricingDto, PricingResponseDto } from './dto';
import { JwtAuthGuard } from '../auth/guards';

@ApiTags('Pricing')
@Controller('pricing')
export class PricingController {
  constructor(private readonly pricingService: PricingService) {}

  @Post('calculate')
  @UseGuards(JwtAuthGuard)
  @ApiBearerAuth('JWT-auth')
  @ApiOperation({ summary: 'Calculate financing offers for a solar system' })
  @ApiResponse({
    status: 200,
    description: 'Financing offers calculated successfully',
    type: PricingResponseDto,
  })
  @ApiResponse({ status: 400, description: 'Invalid input parameters' })
  @ApiResponse({ status: 401, description: 'Unauthorized' })
  calculatePricing(
    @Body() calculatePricingDto: CalculatePricingDto,
  ): PricingResponseDto {
    return this.pricingService.generateFinancingOffers({
      systemSizeKw: calculatePricingDto.systemSizeKw,
      monthlyConsumptionKwh: calculatePricingDto.monthlyConsumptionKwh,
      downPayment: calculatePricingDto.downPayment,
    });
  }
}
