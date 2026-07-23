import {
  IsDateString,
  IsEnum,
  IsMongoId,
  IsNumber,
  IsOptional,
  Min,
  ValidateIf,
} from 'class-validator';
import { BookingSource, CommissionType } from '../../common/enums';

export class CreateCommissionDto {
  @IsMongoId()
  reservationId: string;

  @IsEnum(CommissionType)
  type: CommissionType;

  @ValidateIf((dto) => dto.type === CommissionType.ROOM)
  @IsEnum(BookingSource, {
    message: 'bookingSource is required for room commissions',
  })
  bookingSource?: BookingSource;

  @IsNumber()
  @Min(0)
  commissionAmount: number;

  @IsOptional()
  @IsDateString()
  date?: string;
}
