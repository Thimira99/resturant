import { Injectable, NotFoundException } from '@nestjs/common';
import { InjectModel } from '@nestjs/mongoose';
import { Model, Types } from 'mongoose';
import { Commission } from './schemas/commission.schema';
import { CreateCommissionDto } from './dto/create-commission.dto';
import { UpdateCommissionDto } from './dto/update-commission.dto';
import { CommissionType } from '../common/enums';

@Injectable()
export class CommissionsService {
  constructor(
    @InjectModel(Commission.name)
    private readonly commissionModel: Model<Commission>
  ) {}

  create(dto: CreateCommissionDto) {
    return this.commissionModel.create({
      ...dto,
      date: dto.date ?? new Date(),
    });
  }

  findAll(reservationId?: string, type?: CommissionType) {
    const filter: Record<string, unknown> = {};
    if (reservationId) filter.reservationId = reservationId;
    if (type) filter.type = type;
    return this.commissionModel.find(filter).sort({ date: -1 });
  }

  async findOne(id: string) {
    const commission = await this.commissionModel.findById(id);
    if (!commission) throw new NotFoundException('Commission not found');
    return commission;
  }

  async update(id: string, dto: UpdateCommissionDto) {
    const commission = await this.findOne(id);
    Object.assign(commission, dto);
    await commission.save();
    return commission;
  }

  async remove(id: string) {
    const commission = await this.findOne(id);
    await commission.deleteOne();
    return { deleted: true };
  }

  // Returns { room: number, restaurant: number } totals for a reservation,
  // used by the final bill calculation.
  async sumsForReservation(reservationId: string) {
    const results = await this.commissionModel.aggregate([
      { $match: { reservationId: new Types.ObjectId(reservationId) } },
      { $group: { _id: '$type', total: { $sum: '$commissionAmount' } } },
    ]);

    const sums = { room: 0, restaurant: 0 };
    for (const row of results) {
      if (row._id === CommissionType.ROOM) sums.room = row.total;
      if (row._id === CommissionType.RESTAURANT) sums.restaurant = row.total;
    }
    return sums;
  }
}
