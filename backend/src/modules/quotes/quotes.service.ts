import {
  Injectable,
  NotFoundException,
  ForbiddenException,
} from '@nestjs/common';
import { Quote, Prisma } from '@prisma/client';
import { PrismaService } from '../../database/prisma.service';
import { PricingService } from '../pricing';
import { CreateQuoteDto } from './dto';

@Injectable()
export class QuotesService {
  constructor(
    private readonly prisma: PrismaService,
    private readonly pricingService: PricingService,
  ) {}

  async create(userId: string, createQuoteDto: CreateQuoteDto): Promise<Quote> {
    const { address, monthlyConsumptionKwh, systemSizeKw, downPayment } =
      createQuoteDto;

    // Calculate pricing using the PricingService
    const pricingResult = this.pricingService.generateFinancingOffers({
      systemSizeKw,
      monthlyConsumptionKwh,
      downPayment,
    });

    // Create the quote with all calculated fields
    const quote = await this.prisma.quote.create({
      data: {
        userId,
        address,
        monthlyConsumptionKwh,
        systemSizeKw,
        downPayment,
        systemPrice: pricingResult.systemPrice,
        principalAmount: pricingResult.systemPrice - downPayment,
        riskBand: pricingResult.riskBand,
        offers: pricingResult.offers as unknown as Prisma.InputJsonValue,
      },
    });

    return quote;
  }

  async findAllByUser(userId: string): Promise<Quote[]> {
    return this.prisma.quote.findMany({
      where: { userId, deletedAt: null },
      orderBy: { createdAt: 'desc' },
    });
  }

  async findOne(id: string, userId: string, isAdmin = false): Promise<Quote> {
    const quote = await this.prisma.quote.findFirst({
      where: { id, deletedAt: null },
    });

    if (!quote) {
      throw new NotFoundException(`Quote with ID ${id} not found`);
    }

    // Admin can view any quote, users can only view their own
    if (!isAdmin && quote.userId !== userId) {
      throw new ForbiddenException('You do not have access to this quote');
    }

    return quote;
  }

  async delete(id: string, userId: string): Promise<void> {
    // First verify the quote exists and belongs to the user
    await this.findOne(id, userId);

    // Soft delete - set deletedAt timestamp
    await this.prisma.quote.update({
      where: { id },
      data: { deletedAt: new Date() },
    });
  }

  // Admin methods

  async findAllAdmin(
    search?: string,
  ): Promise<(Quote & { user: { fullName: string; email: string } })[]> {
    const where: Prisma.QuoteWhereInput = {
      deletedAt: null,
    };

    // Filter by user name or email if search provided
    if (search) {
      where.user = {
        OR: [
          { fullName: { contains: search, mode: 'insensitive' } },
          { email: { contains: search, mode: 'insensitive' } },
        ],
      };
    }

    return this.prisma.quote.findMany({
      where,
      include: {
        user: {
          select: {
            fullName: true,
            email: true,
          },
        },
      },
      orderBy: { createdAt: 'desc' },
    });
  }

  async findOneAsAdmin(
    id: string,
  ): Promise<Quote & { user: { fullName: string; email: string } }> {
    const quote = await this.prisma.quote.findFirst({
      where: { id, deletedAt: null },
      include: {
        user: {
          select: {
            fullName: true,
            email: true,
          },
        },
      },
    });

    if (!quote) {
      throw new NotFoundException(`Quote with ID ${id} not found`);
    }

    return quote;
  }
}
