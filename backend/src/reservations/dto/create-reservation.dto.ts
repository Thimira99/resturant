import {
  IsDateString,
  IsEnum,
  IsNotEmpty,
  IsNumber,
  IsOptional,
  IsString,
  Min,
} from 'class-validator';
import { BookingSource, Cabana, ReservationStatus } from '../../common/enums';

export class CreateReservationDto {
  @IsDateString()
  reservationDate: string;

  @IsString()
  @IsNotEmpty()
  guestName: string;

  @IsString()
  @IsNotEmpty()
  contactNumber: string;

  @IsEnum(Cabana)
  cabana: Cabana;

  @IsDateString()
  checkInDate: string;

  @IsDateString()
  checkOutDate: string;

  @IsNumber()
  @Min(0)
  roomCharge: number;

  @IsOptional()
  @IsNumber()
  @Min(0)
  advancePayment?: number;

  @IsEnum(BookingSource)
  bookingSource: BookingSource;

  @IsOptional()
  @IsEnum(ReservationStatus)
  status?: ReservationStatus;
}
