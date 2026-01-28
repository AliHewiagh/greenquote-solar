import { Controller, Get, Param, Query, UseGuards } from '@nestjs/common';
import {
  ApiTags,
  ApiOperation,
  ApiResponse,
  ApiBearerAuth,
  ApiQuery,
  ApiParam,
} from '@nestjs/swagger';
import { Role } from '@prisma/client';
import { QuotesService } from './quotes.service';
import { JwtAuthGuard } from '../auth/guards';
import { RolesGuard } from '../../common/guards';
import { Roles } from '../../common/decorators';

@ApiTags('Admin - Quotes')
@Controller('admin/quotes')
@UseGuards(JwtAuthGuard, RolesGuard)
@ApiBearerAuth('JWT-auth')
@Roles(Role.ADMIN)
export class QuotesAdminController {
  constructor(private readonly quotesService: QuotesService) {}

  @Get()
  @ApiOperation({ summary: 'Get all quotes (admin only)' })
  @ApiQuery({
    name: 'search',
    required: false,
    description: 'Filter by user name or email',
  })
  @ApiResponse({
    status: 200,
    description: 'List of all quotes with user info',
  })
  @ApiResponse({ status: 401, description: 'Unauthorized' })
  @ApiResponse({ status: 403, description: 'Forbidden - Admin only' })
  async findAll(@Query('search') search?: string) {
    return this.quotesService.findAllAdmin(search);
  }

  @Get(':id')
  @ApiOperation({ summary: 'Get a specific quote by ID (admin only)' })
  @ApiParam({ name: 'id', description: 'Quote ID' })
  @ApiResponse({
    status: 200,
    description: 'Quote details with user info',
  })
  @ApiResponse({ status: 401, description: 'Unauthorized' })
  @ApiResponse({ status: 403, description: 'Forbidden - Admin only' })
  @ApiResponse({ status: 404, description: 'Quote not found' })
  async findOne(@Param('id') id: string) {
    return this.quotesService.findOneAsAdmin(id);
  }
}
