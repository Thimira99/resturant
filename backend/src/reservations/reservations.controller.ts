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
import { ReservationsService } from './reservations.service';
import { CreateReservationDto } from './dto/create-reservation.dto';
import { UpdateReservationDto } from './dto/update-reservation.dto';
import { ReservationStatus } from '../common/enums';

@UseGuards(JwtAuthGuard)
@Controller('reservations')
export class ReservationsController {
  constructor(private readonly reservationsService: ReservationsService) {}

  @Post()
  create(@Body() dto: CreateReservationDto) {
    return this.reservationsService.create(dto);
  }

  @Get()
  findAll(
    @Query('status') status?: string,
    @Query('cabana') cabana?: string,
    @Query('bookingSource') bookingSource?: string,
    @Query('search') search?: string,
    @Query('from') from?: string,
    @Query('to') to?: string
  ) {
    return this.reservationsService.findAll({
      status,
      cabana,
      bookingSource,
      search,
      from,
      to,
    });
  }

  @Get(':id')
  findOne(@Param('id') id: string) {
    return this.reservationsService.findOne(id);
  }

  @Patch(':id')
  update(@Param('id') id: string, @Body() dto: UpdateReservationDto) {
    return this.reservationsService.update(id, dto);
  }

  @Delete(':id')
  remove(@Param('id') id: string) {
    return this.reservationsService.remove(id);
  }

  @Post(':id/check-in')
  checkIn(@Param('id') id: string) {
    return this.reservationsService.checkIn(id);
  }

  @Post(':id/check-out')
  checkOut(@Param('id') id: string) {
    return this.reservationsService.checkOut(id);
  }

  @Post(':id/confirm')
  confirm(@Param('id') id: string) {
    return this.reservationsService.setStatus(
      id,
      ReservationStatus.CONFIRMED
    );
  }

  @Post(':id/cancel')
  cancel(@Param('id') id: string) {
    return this.reservationsService.setStatus(
      id,
      ReservationStatus.CANCELLED
    );
  }
}
