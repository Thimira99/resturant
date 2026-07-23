import { Prop, Schema, SchemaFactory } from '@nestjs/mongoose';
import { Document, Types } from 'mongoose';
import { AdditionalChargeType } from '../../common/enums';

@Schema({ collection: 'AdditionalCharge', timestamps: true })
export class AdditionalCharge extends Document {
  @Prop({ type: Types.ObjectId, ref: 'Reservation', required: true })
  reservationId: Types.ObjectId;

  @Prop({ required: true, enum: AdditionalChargeType })
  chargeType: AdditionalChargeType;

  // Free-text detail, mainly meaningful when chargeType is "Other" but
  // allowed alongside any type (e.g. "Extra Bed x2").
  @Prop({ trim: true })
  description?: string;

  @Prop({ required: true, min: 0 })
  amount: number;

  @Prop({ required: true })
  date: Date;
}

export const AdditionalChargeSchema =
  SchemaFactory.createForClass(AdditionalCharge);
