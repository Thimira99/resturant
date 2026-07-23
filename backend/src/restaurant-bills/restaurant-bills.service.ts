import { Injectable, NotFoundException } from '@nestjs/common';
import { InjectModel } from '@nestjs/mongoose';
import { Model, Types } from 'mongoose';
import { RestaurantBill } from './schemas/restaurant-bill.schema';
import { CreateRestaurantBillDto } from './dto/create-restaurant-bill.dto';
import { UpdateRestaurantBillDto } from './dto/update-restaurant-bill.dto';
import { SequenceService } from '../common/services/sequence.service';
import { PaymentStatus } from '../common/enums';

@Injectable()
export class RestaurantBillsService {
  constructor(
    @InjectModel(RestaurantBill.name)
    private readonly billModel: Model<RestaurantBill>,
    private readonly sequenceService: SequenceService
  ) {}

  async create(dto: CreateRestaurantBillDto) {
    const billNo = await this.sequenceService.nextFormatted(
      'restaurant-bill',
      'RB'
    );
    return this.billModel.create({
      ...dto,
      billNo,
      paymentStatus: dto.paymentStatus ?? PaymentStatus.UNPAID,
    });
  }

  async findAll(reservationId?: string) {
    const filter: Record<string, unknown> = {};
    if (reservationId) filter.reservationId = reservationId;
    return this.billModel.find(filter).sort({ billDate: -1 });
  }

  async findOne(id: string) {
    const bill = await this.billModel.findById(id);
    if (!bill) throw new NotFoundException('Restaurant bill not found');
    return bill;
  }

  async update(id: string, dto: UpdateRestaurantBillDto) {
    const bill = await this.findOne(id);
    Object.assign(bill, dto);
    await bill.save();
    return bill;
  }

  async remove(id: string) {
    const bill = await this.findOne(id);
    await bill.deleteOne();
    return { deleted: true };
  }

  // Used by final-bill / reports to sum bills for a reservation without
  // pulling every field.
  async sumForReservation(reservationId: string) {
    const result = await this.billModel.aggregate([
      { $match: { reservationId: new Types.ObjectId(reservationId) } },
      { $group: { _id: null, total: { $sum: '$totalBillAmount' } } },
    ]);
    return result[0]?.total ?? 0;
  }
}
