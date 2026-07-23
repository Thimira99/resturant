import { Prop, Schema, SchemaFactory } from '@nestjs/mongoose';
import { Document, Types } from 'mongoose';
import { BookingSource, CommissionType } from '../../common/enums';

@Schema({ collection: 'Commission', timestamps: true })
export class Commission extends Document {
  @Prop({ type: Types.ObjectId, ref: 'Reservation', required: true })
  reservationId: Types.ObjectId;

  @Prop({ required: true, enum: CommissionType })
  type: CommissionType;

  // Only meaningful for room commissions (the spec's "Room Commission" has
  // a Booking Source field; "Restaurant Commission" doesn't).
  @Prop({ enum: BookingSource })
  bookingSource?: BookingSource;

  @Prop({ required: true, min: 0 })
  commissionAmount: number;

  @Prop({ required: true, default: Date.now })
  date: Date;
}

export const CommissionSchema = SchemaFactory.createForClass(Commission);
