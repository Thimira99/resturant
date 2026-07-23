import { Prop, Schema, SchemaFactory } from '@nestjs/mongoose';
import { Document } from 'mongoose';
import {
  BookingSource,
  Cabana,
  ReservationStatus,
} from '../../common/enums';

@Schema({ collection: 'Reservation', timestamps: true })
export class Reservation extends Document {
  @Prop({ required: true, unique: true })
  reservationNo: string;

  @Prop({ required: true })
  reservationDate: Date;

  @Prop({ required: true, trim: true })
  guestName: string;

  @Prop({ required: true, trim: true })
  contactNumber: string;

  @Prop({ required: true, enum: Cabana })
  cabana: Cabana;

  @Prop({ required: true })
  checkInDate: Date;

  @Prop({ required: true })
  checkOutDate: Date;

  @Prop({ required: true, min: 0, default: 0 })
  roomCharge: number;

  @Prop({ required: true, min: 0, default: 0 })
  advancePayment: number;

  // Room-only balance (roomCharge - advancePayment). Recalculated by the
  // service every time roomCharge/advancePayment change -- this is NOT the
  // same as the reservation's overall Final Balance, which also folds in
  // restaurant bills, additional charges and commissions (see FinalBill).
  @Prop({ required: true, default: 0 })
  balance: number;

  @Prop({ required: true, enum: BookingSource, default: BookingSource.DIRECT })
  bookingSource: BookingSource;

  @Prop({
    required: true,
    enum: ReservationStatus,
    default: ReservationStatus.PENDING,
  })
  status: ReservationStatus;

  // Set automatically when status transitions to "Checked In" / "Checked
  // Out" via the dedicated endpoints, independent of the *planned*
  // checkInDate/checkOutDate above -- lets reports distinguish planned vs.
  // actual dates later if needed.
  @Prop()
  actualCheckInAt?: Date;

  @Prop()
  actualCheckOutAt?: Date;
}

export const ReservationSchema = SchemaFactory.createForClass(Reservation);
