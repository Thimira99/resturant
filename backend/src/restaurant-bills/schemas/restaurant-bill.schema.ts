import { Prop, Schema, SchemaFactory } from '@nestjs/mongoose';
import { Document, Types } from 'mongoose';
import { PaymentStatus } from '../../common/enums';

@Schema({ collection: 'RestaurantBill', timestamps: true })
export class RestaurantBill extends Document {
  @Prop({ required: true, unique: true })
  billNo: string;

  // Optional: walk-in restaurant customers have no reservation at all.
  @Prop({ type: Types.ObjectId, ref: 'Reservation', required: false })
  reservationId?: Types.ObjectId;

  @Prop({ required: true })
  billDate: Date;

  @Prop({ required: true, min: 0 })
  totalBillAmount: number;

  @Prop({
    required: true,
    enum: PaymentStatus,
    default: PaymentStatus.UNPAID,
  })
  paymentStatus: PaymentStatus;

  @Prop({ trim: true })
  note?: string;
}

export const RestaurantBillSchema =
  SchemaFactory.createForClass(RestaurantBill);
