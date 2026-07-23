import { BadRequestException, Controller, Get, Query, UseGuards } from '@nestjs/common';
import { JwtAuthGuard } from '../auth/jwt-auth.guard';
import { ReportsService } from './reports.service';

@UseGuards(JwtAuthGuard)
@Controller('reports')
export class ReportsController {
  constructor(private readonly reportsService: ReportsService) {}

  @Get('monthly')
  monthly(@Query('year') year?: string, @Query('month') month?: string) {
    const now = new Date();
    const y = year ? Number(year) : now.getUTCFullYear();
    const m = month ? Number(month) : now.getUTCMonth() + 1;

    if (!Number.isInteger(m) || m < 1 || m > 12) {
      throw new BadRequestException('month must be between 1 and 12');
    }
    if (!Number.isInteger(y) || y < 2000 || y > 2100) {
      throw new BadRequestException('year is out of range');
    }

    return this.reportsService.monthly(y, m);
  }
}
