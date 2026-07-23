import { PartialType } from '@nestjs/mapped-types';
import { CreateAdditionalChargeDto } from './create-additional-charge.dto';

export class UpdateAdditionalChargeDto extends PartialType(
  CreateAdditionalChargeDto
) {}
