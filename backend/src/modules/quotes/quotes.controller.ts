import { Controller, Post, Get, Body, Param, UseGuards } from '@nestjs/common';
import {
  ApiTags,
  ApiOperation,
  ApiResponse,
  ApiBearerAuth,
  ApiParam,
} from '@nestjs/swagger';
import { Role } from '@prisma/client';
import { QuotesService } from './quotes.service';
import { CreateQuoteDto, QuoteResponseDto } from './dto';
import { JwtAuthGuard } from '../auth/guards';
import { CurrentUser } from '../../common/decorators';
import type { JwtPayload } from '../../common/types';

@ApiTags('Quotes')
@Controller('quotes')
@UseGuards(JwtAuthGuard)
@ApiBearerAuth('JWT-auth')
export class QuotesController {
  constructor(private readonly quotesService: QuotesService) {}

  @Post()
  @ApiOperation({ summary: 'Create a new quote' })
  @ApiResponse({
    status: 201,
    description: 'Quote created successfully',
    type: QuoteResponseDto,
  })
  @ApiResponse({ status: 400, description: 'Invalid input' })
  @ApiResponse({ status: 401, description: 'Unauthorized' })
  async create(
    @CurrentUser() user: JwtPayload,
    @Body() createQuoteDto: CreateQuoteDto,
  ): Promise<QuoteResponseDto> {
    const quote = await this.quotesService.create(user.sub, createQuoteDto);
    return quote as unknown as QuoteResponseDto;
  }

  @Get()
  @ApiOperation({ summary: 'Get all quotes for current user' })
  @ApiResponse({
    status: 200,
    description: 'List of quotes',
    type: [QuoteResponseDto],
  })
  @ApiResponse({ status: 401, description: 'Unauthorized' })
  async findAll(@CurrentUser() user: JwtPayload): Promise<QuoteResponseDto[]> {
    const quotes = await this.quotesService.findAllByUser(user.sub);
    return quotes as unknown as QuoteResponseDto[];
  }

  @Get(':id')
  @ApiOperation({ summary: 'Get a specific quote by ID' })
  @ApiParam({ name: 'id', description: 'Quote ID' })
  @ApiResponse({
    status: 200,
    description: 'Quote details',
    type: QuoteResponseDto,
  })
  @ApiResponse({ status: 401, description: 'Unauthorized' })
  @ApiResponse({ status: 403, description: 'Forbidden - not your quote' })
  @ApiResponse({ status: 404, description: 'Quote not found' })
  async findOne(
    @Param('id') id: string,
    @CurrentUser() user: JwtPayload,
  ): Promise<QuoteResponseDto> {
    const isAdmin = user.role === Role.ADMIN;
    const quote = await this.quotesService.findOne(id, user.sub, isAdmin);
    return quote as unknown as QuoteResponseDto;
  }
}
