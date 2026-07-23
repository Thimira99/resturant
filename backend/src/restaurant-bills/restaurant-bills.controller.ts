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
import { RestaurantBillsService } from './restaurant-bills.service';
import { CreateRestaurantBillDto } from './dto/create-restaurant-bill.dto';
import { UpdateRestaurantBillDto } from './dto/update-restaurant-bill.dto';

@UseGuards(JwtAuthGuard)
@Controller('restaurant-bills')
export class RestaurantBillsController {
  constructor(private readonly billsService: RestaurantBillsService) {}

  @Post()
  create(@Body() dto: CreateRestaurantBillDto) {
    return this.billsService.create(dto);
  }

  @Get()
  findAll(@Query('reservationId') reservationId?: string) {
    return this.billsService.findAll(reservationId);
  }

  @Get(':id')
  findOne(@Param('id') id: string) {
    return this.billsService.findOne(id);
  }

  @Patch(':id')
  update(@Param('id') id: string, @Body() dto: UpdateRestaurantBillDto) {
    return this.billsService.update(id, dto);
  }

  @Delete(':id')
  remove(@Param('id') id: string) {
    return this.billsService.remove(id);
  }
}
