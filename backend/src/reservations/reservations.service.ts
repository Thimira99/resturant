import {
  BadRequestException,
  Injectable,
  NotFoundException,
} from '@nestjs/common';
import { InjectModel } from '@nestjs/mongoose';
import { Model } from 'mongoose';
import { Reservation } from './schemas/reservation.schema';
import { CreateReservationDto } from './dto/create-reservation.dto';
import { UpdateReservationDto } from './dto/update-reservation.dto';
import { SequenceService } from '../common/services/sequence.service';
import { ReservationStatus } from '../common/enums';

export interface ReservationQuery {
  status?: string;
  cabana?: string;
  bookingSource?: string;
  search?: string;
  from?: string;
  to?: string;
}

@Injectable()
export class ReservationsService {
  constructor(
    @InjectModel(Reservation.name)
    private readonly reservationModel: Model<Reservation>,
    private readonly sequenceService: SequenceService
  ) {}

  // Room-only balance. Can go negative if the guest has paid more in
  // advance than the room charge -- that's meaningful (overpayment), so we
  // don't clamp it to zero.
  private calculateBalance(roomCharge: number, advancePayment: number) {
    return roomCharge - advancePayment;
  }

  async create(dto: CreateReservationDto) {
    if (new Date(dto.checkOutDate) < new Date(dto.checkInDate)) {
      throw new BadRequestException(
        'Check-out date cannot be before check-in date'
      );
    }

    const reservationNo = await this.sequenceService.nextFormatted(
      'reservation',
      'RES'
    );
    const advancePayment = dto.advancePayment ?? 0;

    const reservation = await this.reservationModel.create({
      ...dto,
      reservationNo,
      advancePayment,
      balance: this.calculateBalance(dto.roomCharge, advancePayment),
      status: dto.status ?? ReservationStatus.PENDING,
    });

    return reservation;
  }

  async findAll(query: ReservationQuery) {
    const filter: Record<string, unknown> = {};

    if (query.status) filter.status = query.status;
    if (query.cabana) filter.cabana = query.cabana;
    if (query.bookingSource) filter.bookingSource = query.bookingSource;

    if (query.from || query.to) {
      filter.checkInDate = {};
      if (query.from) (filter.checkInDate as any).$gte = new Date(query.from);
      if (query.to) (filter.checkInDate as any).$lte = new Date(query.to);
    }

    if (query.search) {
      const regex = new RegExp(
        query.search.replace(/[.*+?^${}()|[\]\\]/g, '\\$&'),
        'i'
      );
      filter.$or = [
        { guestName: regex },
        { contactNumber: regex },
        { reservationNo: regex },
      ];
    }

    return this.reservationModel.find(filter).sort({ createdAt: -1 });
  }

  async findOne(id: string) {
    const reservation = await this.reservationModel.findById(id);
    if (!reservation) {
      throw new NotFoundException('Reservation not found');
    }
    return reservation;
  }

  async update(id: string, dto: UpdateReservationDto) {
    const reservation = await this.findOne(id);

    Object.assign(reservation, dto);

    if (dto.roomCharge !== undefined || dto.advancePayment !== undefined) {
      reservation.balance = this.calculateBalance(
        reservation.roomCharge,
        reservation.advancePayment
      );
    }

    await reservation.save();
    return reservation;
  }

  async remove(id: string) {
    const reservation = await this.findOne(id);
    await reservation.deleteOne();
    return { deleted: true };
  }

  async checkIn(id: string) {
    const reservation = await this.findOne(id);
    reservation.status = ReservationStatus.CHECKED_IN;
    reservation.actualCheckInAt = new Date();
    await reservation.save();
    return reservation;
  }

  async checkOut(id: string) {
    const reservation = await this.findOne(id);
    reservation.status = ReservationStatus.CHECKED_OUT;
    reservation.actualCheckOutAt = new Date();
    await reservation.save();
    return reservation;
  }

  async setStatus(id: string, status: ReservationStatus) {
    const reservation = await this.findOne(id);
    reservation.status = status;
    await reservation.save();
    return reservation;
  }
}
