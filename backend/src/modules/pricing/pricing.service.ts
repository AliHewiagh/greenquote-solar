import { Injectable, BadRequestException } from '@nestjs/common';
import { RiskBand } from '@prisma/client';

export interface FinancingOffer {
  termYears: number;
  apr: number;
  principalUsed: number;
  monthlyPayment: number;
}

export interface PricingResult {
  systemPrice: number;
  riskBand: RiskBand;
  offers: FinancingOffer[];
}

export interface GenerateOffersInput {
  systemSizeKw: number;
  monthlyConsumptionKwh: number;
  downPayment: number;
}

@Injectable()
export class PricingService {
  // System price multiplier (currency agnostic)
  private readonly PRICE_PER_KW = 1200;

  // Available loan terms in years
  private readonly AVAILABLE_TERMS = [5, 10, 15];

  // APR by risk band (as decimal)
  private readonly APR_BY_BAND: Record<RiskBand, number> = {
    [RiskBand.A]: 0.069, // 6.9%
    [RiskBand.B]: 0.089, // 8.9%
    [RiskBand.C]: 0.119, // 11.9%
  };

  calculateSystemPrice(systemSizeKw: number): number {
    if (systemSizeKw <= 0) {
      throw new BadRequestException('System size must be greater than 0');
    }

    return systemSizeKw * this.PRICE_PER_KW;
  }

  determineRiskBand(
    monthlyConsumptionKwh: number,
    systemSizeKw: number,
  ): RiskBand {
    if (monthlyConsumptionKwh <= 0) {
      throw new BadRequestException(
        'Monthly consumption must be greater than 0',
      );
    }

    if (systemSizeKw <= 0) {
      throw new BadRequestException('System size must be greater than 0');
    }

    // Band A: monthlyConsumptionKwh >= 400 AND systemSizeKw <= 6
    if (monthlyConsumptionKwh >= 400 && systemSizeKw <= 6) {
      return RiskBand.A;
    }

    // Band B: monthlyConsumptionKwh >= 250
    if (monthlyConsumptionKwh >= 250) {
      return RiskBand.B;
    }

    // Band C: otherwise
    return RiskBand.C;
  }

  getApr(riskBand: RiskBand): number {
    return this.APR_BY_BAND[riskBand];
  }

  calculateMonthlyPayment(
    principal: number,
    annualRate: number,
    termYears: number,
  ): number {
    if (principal <= 0) {
      throw new BadRequestException('Principal must be greater than 0');
    }

    if (annualRate < 0) {
      throw new BadRequestException('APR cannot be negative');
    }

    if (termYears <= 0) {
      throw new BadRequestException('Term must be greater than 0');
    }

    // Monthly interest rate
    const monthlyRate = annualRate / 12;

    // Total number of payments
    const numPayments = termYears * 12;

    // Amortization formula: M = P * [r(1+r)^n] / [(1+r)^n - 1]
    // Reference: https://en.wikipedia.org/wiki/Amortization_calculator
    if (monthlyRate === 0) {
      // Edge case: 0% interest
      return Math.round((principal / numPayments) * 100) / 100;
    }

    const factor = Math.pow(1 + monthlyRate, numPayments);
    const monthlyPayment = principal * ((monthlyRate * factor) / (factor - 1));

    // Round to 2 decimal places
    return Math.round(monthlyPayment * 100) / 100;
  }

  generateFinancingOffers(input: GenerateOffersInput): PricingResult {
    const { systemSizeKw, monthlyConsumptionKwh, downPayment } = input;

    // Calculate system price
    const systemPrice = this.calculateSystemPrice(systemSizeKw);

    // Validate down payment
    if (downPayment < 0) {
      throw new BadRequestException('Down payment cannot be negative');
    }

    if (downPayment >= systemPrice) {
      throw new BadRequestException(
        'Down payment cannot exceed or equal system price',
      );
    }

    // Determine risk band based on consumption and system size
    const riskBand = this.determineRiskBand(
      monthlyConsumptionKwh,
      systemSizeKw,
    );
    const apr = this.getApr(riskBand);

    // Calculate principal (system price minus down payment)
    const principalUsed = systemPrice - downPayment;

    // Generate offers for each available term
    const offers: FinancingOffer[] = this.AVAILABLE_TERMS.map((termYears) => {
      const monthlyPayment = this.calculateMonthlyPayment(
        principalUsed,
        apr,
        termYears,
      );

      return {
        termYears,
        apr,
        principalUsed,
        monthlyPayment,
      };
    });

    return {
      systemPrice,
      riskBand,
      offers,
    };
  }
}
