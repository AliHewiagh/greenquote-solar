import { Test, TestingModule } from '@nestjs/testing';
import { PricingService } from './pricing.service';
import { RiskBand } from '@prisma/client';

describe('PricingService', () => {
  let service: PricingService;

  beforeEach(async () => {
    const module: TestingModule = await Test.createTestingModule({
      providers: [PricingService],
    }).compile();

    service = module.get<PricingService>(PricingService);
  });

  describe('calculateSystemPrice', () => {
    it('should calculate system price as systemSizeKw * 1200', () => {
      // 8kW system = 8 * 1200 = 9600
      const result = service.calculateSystemPrice(8);

      expect(result).toBe(9600);
    });

    it('should return higher price for larger systems', () => {
      const smallSystem = service.calculateSystemPrice(5);
      const largeSystem = service.calculateSystemPrice(10);

      expect(smallSystem).toBe(6000); // 5 * 1200
      expect(largeSystem).toBe(12000); // 10 * 1200
      expect(largeSystem).toBeGreaterThan(smallSystem);
    });

    it('should throw error for invalid system size', () => {
      expect(() => service.calculateSystemPrice(0)).toThrow();
      expect(() => service.calculateSystemPrice(-5)).toThrow();
    });
  });

  describe('determineRiskBand', () => {
    it('should return RiskBand.A when consumption >= 400 AND systemSize <= 6', () => {
      expect(service.determineRiskBand(400, 6)).toBe(RiskBand.A);
      expect(service.determineRiskBand(500, 5)).toBe(RiskBand.A);
      expect(service.determineRiskBand(600, 4)).toBe(RiskBand.A);
    });

    it('should NOT return RiskBand.A when systemSize > 6 even if consumption >= 400', () => {
      // High consumption but large system -> Band B (not A)
      expect(service.determineRiskBand(400, 7)).toBe(RiskBand.B);
      expect(service.determineRiskBand(500, 8)).toBe(RiskBand.B);
    });

    it('should return RiskBand.B when consumption >= 250 (and not qualifying for A)', () => {
      expect(service.determineRiskBand(250, 7)).toBe(RiskBand.B);
      expect(service.determineRiskBand(300, 10)).toBe(RiskBand.B);
      expect(service.determineRiskBand(399, 6)).toBe(RiskBand.B); // Just under 400
    });

    it('should return RiskBand.C when consumption < 250', () => {
      expect(service.determineRiskBand(249, 5)).toBe(RiskBand.C);
      expect(service.determineRiskBand(200, 6)).toBe(RiskBand.C);
      expect(service.determineRiskBand(100, 10)).toBe(RiskBand.C);
    });

    it('should throw error for invalid inputs', () => {
      expect(() => service.determineRiskBand(0, 5)).toThrow();
      expect(() => service.determineRiskBand(-100, 5)).toThrow();
      expect(() => service.determineRiskBand(400, 0)).toThrow();
      expect(() => service.determineRiskBand(400, -1)).toThrow();
    });
  });

  describe('getApr', () => {
    it('should return 6.9% APR for RiskBand.A', () => {
      const apr = service.getApr(RiskBand.A);
      expect(apr).toBe(0.069);
    });

    it('should return 8.9% APR for RiskBand.B', () => {
      const apr = service.getApr(RiskBand.B);
      expect(apr).toBe(0.089);
    });

    it('should return 11.9% APR for RiskBand.C', () => {
      const apr = service.getApr(RiskBand.C);
      expect(apr).toBe(0.119);
    });

    it('should return progressively higher rates for worse bands', () => {
      const aprA = service.getApr(RiskBand.A);
      const aprB = service.getApr(RiskBand.B);
      const aprC = service.getApr(RiskBand.C);

      expect(aprB).toBeGreaterThan(aprA);
      expect(aprC).toBeGreaterThan(aprB);
    });
  });

  describe('calculateMonthlyPayment', () => {
    it('should calculate monthly payment using amortization formula', () => {
      // $10,000 principal, 6.9% APR, 10 years
      const principal = 10000;
      const apr = 0.069;
      const termYears = 10;

      const monthly = service.calculateMonthlyPayment(
        principal,
        apr,
        termYears,
      );

      // Verified with amortization calculator
      expect(monthly).toBeGreaterThan(110);
      expect(monthly).toBeLessThan(120);
    });

    it('should return higher payment for shorter terms', () => {
      const principal = 10000;
      const apr = 0.069;

      const payment5yr = service.calculateMonthlyPayment(principal, apr, 5);
      const payment10yr = service.calculateMonthlyPayment(principal, apr, 10);
      const payment15yr = service.calculateMonthlyPayment(principal, apr, 15);

      expect(payment5yr).toBeGreaterThan(payment10yr);
      expect(payment10yr).toBeGreaterThan(payment15yr);
    });

    it('should return higher payment for higher APR', () => {
      const principal = 10000;
      const termYears = 10;

      const paymentLowApr = service.calculateMonthlyPayment(
        principal,
        0.069,
        termYears,
      );
      const paymentHighApr = service.calculateMonthlyPayment(
        principal,
        0.119,
        termYears,
      );

      expect(paymentHighApr).toBeGreaterThan(paymentLowApr);
    });

    it('should throw error for invalid inputs', () => {
      expect(() => service.calculateMonthlyPayment(0, 0.069, 10)).toThrow();
      expect(() => service.calculateMonthlyPayment(-1000, 0.069, 10)).toThrow();
      expect(() => service.calculateMonthlyPayment(10000, -0.01, 10)).toThrow();
      expect(() => service.calculateMonthlyPayment(10000, 0.069, 0)).toThrow();
    });
  });

  describe('generateFinancingOffers', () => {
    const validInput = {
      systemSizeKw: 5,
      monthlyConsumptionKwh: 450,
      downPayment: 1000,
    };

    it('should generate 3 financing offers (5, 10, 15 years)', () => {
      const result = service.generateFinancingOffers(validInput);

      expect(result.offers.length).toBe(3);
      expect(result.offers.map((o) => o.termYears)).toEqual([5, 10, 15]);
    });

    it('should include systemPrice and riskBand in result', () => {
      const result = service.generateFinancingOffers(validInput);

      expect(result.systemPrice).toBe(6000); // 5 * 1200
      expect(result.riskBand).toBe(RiskBand.A); // consumption >= 400 AND size <= 6
    });

    it('should return offers with termYears, apr, principalUsed, monthlyPayment', () => {
      const result = service.generateFinancingOffers(validInput);

      result.offers.forEach((offer) => {
        expect(offer).toHaveProperty('termYears');
        expect(offer).toHaveProperty('apr');
        expect(offer).toHaveProperty('principalUsed');
        expect(offer).toHaveProperty('monthlyPayment');
      });
    });

    it('should calculate principalUsed as systemPrice minus downPayment', () => {
      const result = service.generateFinancingOffers(validInput);

      // systemPrice = 5 * 1200 = 6000
      // principalUsed = 6000 - 1000 = 5000
      expect(result.offers[0].principalUsed).toBe(5000);
    });

    it('should apply correct APR based on risk band', () => {
      // Band A scenario
      const resultA = service.generateFinancingOffers({
        systemSizeKw: 5,
        monthlyConsumptionKwh: 450, // >= 400 AND size <= 6 -> A
        downPayment: 0,
      });
      expect(resultA.riskBand).toBe(RiskBand.A);
      expect(resultA.offers[0].apr).toBe(0.069);

      // Band B scenario
      const resultB = service.generateFinancingOffers({
        systemSizeKw: 8,
        monthlyConsumptionKwh: 300, // >= 250 but size > 6 -> B
        downPayment: 0,
      });
      expect(resultB.riskBand).toBe(RiskBand.B);
      expect(resultB.offers[0].apr).toBe(0.089);

      // Band C scenario
      const resultC = service.generateFinancingOffers({
        systemSizeKw: 5,
        monthlyConsumptionKwh: 200, // < 250 -> C
        downPayment: 0,
      });
      expect(resultC.riskBand).toBe(RiskBand.C);
      expect(resultC.offers[0].apr).toBe(0.119);
    });

    it('should throw error if down payment exceeds system price', () => {
      expect(() =>
        service.generateFinancingOffers({
          ...validInput,
          downPayment: 100000, // Way more than system price
        }),
      ).toThrow();
    });

    it('should throw error for negative down payment', () => {
      expect(() =>
        service.generateFinancingOffers({
          ...validInput,
          downPayment: -100,
        }),
      ).toThrow();
    });
  });
});
