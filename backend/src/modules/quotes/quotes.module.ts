import { Module } from '@nestjs/common';
import { QuotesService } from './quotes.service';
import { QuotesController } from './quotes.controller';
import { QuotesAdminController } from './quotes-admin.controller';
import { PricingModule } from '../pricing';

@Module({
  imports: [PricingModule],
  controllers: [QuotesController, QuotesAdminController],
  providers: [QuotesService],
  exports: [QuotesService],
})
export class QuotesModule {}
