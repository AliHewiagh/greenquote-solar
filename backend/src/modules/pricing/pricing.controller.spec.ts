import { Test, TestingModule } from '@nestjs/testing';
import { RiskBand } from '@prisma/client';
import { PricingController } from './pricing.controller';
import { PricingService, PricingResult } from './pricing.service';
import { CalculatePricingDto } from './dto';

describe('PricingController', () => {
  let controller: PricingController;
  let pricingService: jest.Mocked<PricingService>;

  const mockPricingResult: PricingResult = {
    systemPrice: 6000,
    riskBand: RiskBand.A,
    offers: [
      {
        termYears: 5,
        apr: 0.069,
        principalUsed: 5000,
        monthlyPayment: 98.64,
      },
      {
        termYears: 10,
        apr: 0.069,
        principalUsed: 5000,
        monthlyPayment: 57.38,
      },
      {
        termYears: 15,
        apr: 0.069,
        principalUsed: 5000,
        monthlyPayment: 44.19,
      },
    ],
  };

  beforeEach(async () => {
    const mockPricingService = {
      generateFinancingOffers: jest.fn(),
    };

    const module: TestingModule = await Test.createTestingModule({
      controllers: [PricingController],
      providers: [{ provide: PricingService, useValue: mockPricingService }],
    }).compile();

    controller = module.get<PricingController>(PricingController);
    pricingService = module.get(PricingService);
  });

  describe('calculatePricing', () => {
    const calculatePricingDto: CalculatePricingDto = {
      systemSizeKw: 5,
      monthlyConsumptionKwh: 450,
      downPayment: 1000,
    };

    it('should call pricingService.generateFinancingOffers with correct params', () => {
      pricingService.generateFinancingOffers.mockReturnValue(mockPricingResult);

      controller.calculatePricing(calculatePricingDto);

      expect(pricingService.generateFinancingOffers).toHaveBeenCalledWith({
        systemSizeKw: 5,
        monthlyConsumptionKwh: 450,
        downPayment: 1000,
      });
    });

    it('should return pricing result with systemPrice, riskBand, and offers', () => {
      pricingService.generateFinancingOffers.mockReturnValue(mockPricingResult);

      const result = controller.calculatePricing(calculatePricingDto);

      expect(result).toHaveProperty('systemPrice');
      expect(result).toHaveProperty('riskBand');
      expect(result).toHaveProperty('offers');
      expect(result.systemPrice).toBe(6000);
      expect(result.riskBand).toBe(RiskBand.A);
    });

    it('should return 3 financing offers (5, 10, 15 years)', () => {
      pricingService.generateFinancingOffers.mockReturnValue(mockPricingResult);

      const result = controller.calculatePricing(calculatePricingDto);

      expect(result.offers.length).toBe(3);
      expect(result.offers.map((o) => o.termYears)).toEqual([5, 10, 15]);
    });

    it('should return offers with termYears, apr, principalUsed, monthlyPayment', () => {
      pricingService.generateFinancingOffers.mockReturnValue(mockPricingResult);

      const result = controller.calculatePricing(calculatePricingDto);

      result.offers.forEach((offer) => {
        expect(offer).toHaveProperty('termYears');
        expect(offer).toHaveProperty('apr');
        expect(offer).toHaveProperty('principalUsed');
        expect(offer).toHaveProperty('monthlyPayment');
      });
    });
  });
});
