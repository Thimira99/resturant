import {
  IsDateString,
  IsEnum,
  IsMongoId,
  IsNotEmpty,
  IsNumber,
  IsOptional,
  IsString,
  Min,
  ValidateIf,
} from 'class-validator';
import { AdditionalChargeType } from '../../common/enums';

export class CreateAdditionalChargeDto {
  @IsMongoId()
  reservationId: string;

  @IsEnum(AdditionalChargeType)
  chargeType: AdditionalChargeType;

  // Required specifically for "Other" so it's never a mystery line item in
  // the final bill; optional (but still allowed) for the named types.
  @ValidateIf((dto) => dto.chargeType === AdditionalChargeType.OTHER)
  @IsString()
  @IsNotEmpty({ message: 'Description is required for "Other" charges' })
  description?: string;

  @IsNumber()
  @Min(0)
  amount: number;

  @IsDateString()
  date: string;
}
