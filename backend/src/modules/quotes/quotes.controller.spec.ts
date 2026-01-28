import { Test, TestingModule } from '@nestjs/testing';
import { RiskBand, Role } from '@prisma/client';
import { QuotesController } from './quotes.controller';
import { QuotesService } from './quotes.service';
import { CreateQuoteDto } from './dto';
import type { JwtPayload } from '../../common/types';

describe('QuotesController', () => {
  let controller: QuotesController;
  let quotesService: jest.Mocked<QuotesService>;

  const mockUser: JwtPayload = {
    sub: 'user-123',
    email: 'test@example.com',
    role: Role.USER,
  };

  const mockQuote = {
    id: 'quote-123',
    userId: mockUser.sub,
    address: '123 Solar Street, Austin, TX 78701',
    monthlyConsumptionKwh: 450,
    systemSizeKw: 5,
    downPayment: 1000,
    systemPrice: 6000,
    principalAmount: 5000,
    riskBand: RiskBand.A,
    offers: [
      { termYears: 5, apr: 0.069, principalUsed: 5000, monthlyPayment: 98.64 },
      { termYears: 10, apr: 0.069, principalUsed: 5000, monthlyPayment: 57.38 },
      { termYears: 15, apr: 0.069, principalUsed: 5000, monthlyPayment: 44.19 },
    ],
    createdAt: new Date(),
    deletedAt: null,
  };

  beforeEach(async () => {
    const mockQuotesService = {
      create: jest.fn(),
      findAllByUser: jest.fn(),
      findOne: jest.fn(),
    };

    const module: TestingModule = await Test.createTestingModule({
      controllers: [QuotesController],
      providers: [{ provide: QuotesService, useValue: mockQuotesService }],
    }).compile();

    controller = module.get<QuotesController>(QuotesController);
    quotesService = module.get(QuotesService);
  });

  describe('create', () => {
    const createQuoteDto: CreateQuoteDto = {
      address: '123 Solar Street, Austin, TX 78701',
      monthlyConsumptionKwh: 450,
      systemSizeKw: 5,
      downPayment: 1000,
    };

    it('should create a quote for the current user', async () => {
      quotesService.create.mockResolvedValue(mockQuote);

      const result = await controller.create(mockUser, createQuoteDto);

      expect(result).toEqual(mockQuote);
      expect(quotesService.create).toHaveBeenCalledWith(
        mockUser.sub,
        createQuoteDto,
      );
    });
  });

  describe('findAll', () => {
    it('should return all quotes for the current user', async () => {
      const quotes = [mockQuote, { ...mockQuote, id: 'quote-456' }];
      quotesService.findAllByUser.mockResolvedValue(quotes);

      const result = await controller.findAll(mockUser);

      expect(result).toEqual(quotes);
      expect(quotesService.findAllByUser).toHaveBeenCalledWith(mockUser.sub);
    });

    it('should return empty array if no quotes', async () => {
      quotesService.findAllByUser.mockResolvedValue([]);

      const result = await controller.findAll(mockUser);

      expect(result).toEqual([]);
    });
  });

  describe('findOne', () => {
    it('should return a specific quote for regular user', async () => {
      quotesService.findOne.mockResolvedValue(mockQuote);

      const result = await controller.findOne('quote-123', mockUser);

      expect(result).toEqual(mockQuote);
      expect(quotesService.findOne).toHaveBeenCalledWith(
        'quote-123',
        mockUser.sub,
        false, // isAdmin = false for regular user
      );
    });

    it('should pass isAdmin=true for admin user', async () => {
      const adminUser: JwtPayload = {
        ...mockUser,
        role: Role.ADMIN,
      };
      quotesService.findOne.mockResolvedValue(mockQuote);

      await controller.findOne('quote-123', adminUser);

      expect(quotesService.findOne).toHaveBeenCalledWith(
        'quote-123',
        adminUser.sub,
        true, // isAdmin = true for admin
      );
    });
  });
});
