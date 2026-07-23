import {
  IsDateString,
  IsEnum,
  IsMongoId,
  IsNumber,
  IsOptional,
  IsString,
  Min,
} from 'class-validator';
import { PaymentStatus } from '../../common/enums';

export class CreateRestaurantBillDto {
  @IsOptional()
  @IsMongoId()
  reservationId?: string;

  @IsDateString()
  billDate: string;

  @IsNumber()
  @Min(0)
  totalBillAmount: number;

  @IsOptional()
  @IsEnum(PaymentStatus)
  paymentStatus?: PaymentStatus;

  @IsOptional()
  @IsString()
  note?: string;
}
