import { Test, TestingModule } from '@nestjs/testing';
import { NotFoundException, ForbiddenException } from '@nestjs/common';
import { RiskBand } from '@prisma/client';
import { QuotesService } from './quotes.service';
import { PricingService } from '../pricing';
import { PrismaService } from '../../database/prisma.service';
import { CreateQuoteDto } from './dto';

describe('QuotesService', () => {
  let service: QuotesService;
  let prismaService: jest.Mocked<PrismaService>;
  let pricingService: jest.Mocked<PricingService>;

  const mockUserId = 'user-123';

  const mockPricingResult = {
    systemPrice: 6000,
    riskBand: RiskBand.A,
    offers: [
      { termYears: 5, apr: 0.069, principalUsed: 5000, monthlyPayment: 98.64 },
      { termYears: 10, apr: 0.069, principalUsed: 5000, monthlyPayment: 57.38 },
      { termYears: 15, apr: 0.069, principalUsed: 5000, monthlyPayment: 44.19 },
    ],
  };

  const mockQuote = {
    id: 'quote-123',
    userId: mockUserId,
    address: '123 Solar Street, Austin, TX 78701',
    monthlyConsumptionKwh: 450,
    systemSizeKw: 5,
    downPayment: 1000,
    systemPrice: 6000,
    principalAmount: 5000,
    riskBand: RiskBand.A,
    offers: mockPricingResult.offers,
    createdAt: new Date(),
    deletedAt: null,
  };

  beforeEach(async () => {
    const mockPrismaService = {
      quote: {
        create: jest.fn(),
        findMany: jest.fn(),
        findFirst: jest.fn(),
        update: jest.fn(),
      },
    };

    const mockPricingService = {
      generateFinancingOffers: jest.fn(),
    };

    const module: TestingModule = await Test.createTestingModule({
      providers: [
        QuotesService,
        { provide: PrismaService, useValue: mockPrismaService },
        { provide: PricingService, useValue: mockPricingService },
      ],
    }).compile();

    service = module.get<QuotesService>(QuotesService);
    prismaService = module.get(PrismaService);
    pricingService = module.get(PricingService);
  });

  describe('create', () => {
    const createQuoteDto: CreateQuoteDto = {
      address: '123 Solar Street, Austin, TX 78701',
      monthlyConsumptionKwh: 450,
      systemSizeKw: 5,
      downPayment: 1000,
    };

    it('should create a quote with pricing calculations', async () => {
      pricingService.generateFinancingOffers.mockReturnValue(mockPricingResult);
      prismaService.quote.create.mockResolvedValue(mockQuote);

      const result = await service.create(mockUserId, createQuoteDto);

      expect(result).toEqual(mockQuote);
      expect(pricingService.generateFinancingOffers).toHaveBeenCalledWith({
        systemSizeKw: createQuoteDto.systemSizeKw,
        monthlyConsumptionKwh: createQuoteDto.monthlyConsumptionKwh,
        downPayment: createQuoteDto.downPayment,
      });
    });

    it('should store pricing result in the quote', async () => {
      pricingService.generateFinancingOffers.mockReturnValue(mockPricingResult);
      prismaService.quote.create.mockResolvedValue(mockQuote);

      await service.create(mockUserId, createQuoteDto);

      expect(prismaService.quote.create).toHaveBeenCalledWith({
        data: {
          userId: mockUserId,
          address: createQuoteDto.address,
          monthlyConsumptionKwh: createQuoteDto.monthlyConsumptionKwh,
          systemSizeKw: createQuoteDto.systemSizeKw,
          downPayment: createQuoteDto.downPayment,
          systemPrice: mockPricingResult.systemPrice,
          principalAmount:
            mockPricingResult.systemPrice - createQuoteDto.downPayment,
          riskBand: mockPricingResult.riskBand,
          offers: mockPricingResult.offers,
        },
      });
    });
  });

  describe('findAllByUser', () => {
    it('should return all active quotes for a user (excludes soft-deleted)', async () => {
      const quotes = [mockQuote, { ...mockQuote, id: 'quote-456' }];
      prismaService.quote.findMany.mockResolvedValue(quotes);

      const result = await service.findAllByUser(mockUserId);

      expect(result).toEqual(quotes);
      expect(prismaService.quote.findMany).toHaveBeenCalledWith({
        where: { userId: mockUserId, deletedAt: null },
        orderBy: { createdAt: 'desc' },
      });
    });

    it('should return empty array if user has no quotes', async () => {
      prismaService.quote.findMany.mockResolvedValue([]);

      const result = await service.findAllByUser(mockUserId);

      expect(result).toEqual([]);
    });
  });

  describe('findOne', () => {
    it('should return a quote by id (excludes soft-deleted)', async () => {
      prismaService.quote.findFirst.mockResolvedValue(mockQuote);

      const result = await service.findOne('quote-123', mockUserId);

      expect(result).toEqual(mockQuote);
      expect(prismaService.quote.findFirst).toHaveBeenCalledWith({
        where: { id: 'quote-123', deletedAt: null },
      });
    });

    it('should throw NotFoundException if quote does not exist', async () => {
      prismaService.quote.findFirst.mockResolvedValue(null);

      await expect(
        service.findOne('nonexistent-id', mockUserId),
      ).rejects.toThrow(NotFoundException);
    });

    it('should throw ForbiddenException if quote belongs to different user', async () => {
      prismaService.quote.findFirst.mockResolvedValue({
        ...mockQuote,
        userId: 'different-user',
      });

      await expect(service.findOne('quote-123', mockUserId)).rejects.toThrow(
        ForbiddenException,
      );
    });

    it('should allow admin to view any quote', async () => {
      prismaService.quote.findFirst.mockResolvedValue({
        ...mockQuote,
        userId: 'different-user',
      });

      const result = await service.findOne('quote-123', mockUserId, true);

      expect(result.userId).toBe('different-user');
    });
  });

  describe('delete (soft delete)', () => {
    it('should soft delete a quote by setting deletedAt', async () => {
      prismaService.quote.findFirst.mockResolvedValue(mockQuote);
      prismaService.quote.update.mockResolvedValue({
        ...mockQuote,
        deletedAt: new Date(),
      });

      await service.delete('quote-123', mockUserId);

      expect(prismaService.quote.update).toHaveBeenCalledWith({
        where: { id: 'quote-123' },
        data: { deletedAt: expect.any(Date) },
      });
    });

    it('should throw NotFoundException if quote does not exist', async () => {
      prismaService.quote.findFirst.mockResolvedValue(null);

      await expect(
        service.delete('nonexistent-id', mockUserId),
      ).rejects.toThrow(NotFoundException);
    });

    it('should throw ForbiddenException if quote belongs to different user', async () => {
      prismaService.quote.findFirst.mockResolvedValue({
        ...mockQuote,
        userId: 'different-user',
      });

      await expect(service.delete('quote-123', mockUserId)).rejects.toThrow(
        ForbiddenException,
      );
    });
  });
});
