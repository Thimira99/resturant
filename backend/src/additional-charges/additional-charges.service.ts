import { Injectable, NotFoundException } from '@nestjs/common';
import { InjectModel } from '@nestjs/mongoose';
import { Model, Types } from 'mongoose';
import { AdditionalCharge } from './schemas/additional-charge.schema';
import { CreateAdditionalChargeDto } from './dto/create-additional-charge.dto';
import { UpdateAdditionalChargeDto } from './dto/update-additional-charge.dto';

@Injectable()
export class AdditionalChargesService {
  constructor(
    @InjectModel(AdditionalCharge.name)
    private readonly chargeModel: Model<AdditionalCharge>
  ) {}

  create(dto: CreateAdditionalChargeDto) {
    return this.chargeModel.create(dto);
  }

  findAll(reservationId?: string) {
    const filter: Record<string, unknown> = {};
    if (reservationId) filter.reservationId = reservationId;
    return this.chargeModel.find(filter).sort({ date: -1 });
  }

  async findOne(id: string) {
    const charge = await this.chargeModel.findById(id);
    if (!charge) throw new NotFoundException('Additional charge not found');
    return charge;
  }

  async update(id: string, dto: UpdateAdditionalChargeDto) {
    const charge = await this.findOne(id);
    Object.assign(charge, dto);
    await charge.save();
    return charge;
  }

  async remove(id: string) {
    const charge = await this.findOne(id);
    await charge.deleteOne();
    return { deleted: true };
  }

  async sumForReservation(reservationId: string) {
    const result = await this.chargeModel.aggregate([
      { $match: { reservationId: new Types.ObjectId(reservationId) } },
      { $group: { _id: null, total: { $sum: '$amount' } } },
    ]);
    return result[0]?.total ?? 0;
  }
}
