import { Controller, Get, Param, UseGuards } from '@nestjs/common';
import { JwtAuthGuard } from '../auth/jwt-auth.guard';
import { FinalBillService } from './final-bill.service';

@UseGuards(JwtAuthGuard)
@Controller('reservations/:id/final-bill')
export class FinalBillController {
  constructor(private readonly finalBillService: FinalBillService) {}

  @Get()
  get(@Param('id') id: string) {
    return this.finalBillService.calculate(id);
  }
}
