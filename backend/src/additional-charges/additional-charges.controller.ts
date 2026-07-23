import {
  Body,
  Controller,
  Delete,
  Get,
  Param,
  Patch,
  Post,
  Query,
  UseGuards,
} from '@nestjs/common';
import { JwtAuthGuard } from '../auth/jwt-auth.guard';
import { AdditionalChargesService } from './additional-charges.service';
import { CreateAdditionalChargeDto } from './dto/create-additional-charge.dto';
import { UpdateAdditionalChargeDto } from './dto/update-additional-charge.dto';

@UseGuards(JwtAuthGuard)
@Controller('additional-charges')
export class AdditionalChargesController {
  constructor(private readonly chargesService: AdditionalChargesService) {}

  @Post()
  create(@Body() dto: CreateAdditionalChargeDto) {
    return this.chargesService.create(dto);
  }

  @Get()
  findAll(@Query('reservationId') reservationId?: string) {
    return this.chargesService.findAll(reservationId);
  }

  @Get(':id')
  findOne(@Param('id') id: string) {
    return this.chargesService.findOne(id);
  }

  @Patch(':id')
  update(@Param('id') id: string, @Body() dto: UpdateAdditionalChargeDto) {
    return this.chargesService.update(id, dto);
  }

  @Delete(':id')
  remove(@Param('id') id: string) {
    return this.chargesService.remove(id);
  }
}
