import { PartialType } from '@nestjs/mapped-types';
import { CreateRestaurantBillDto } from './create-restaurant-bill.dto';

export class UpdateRestaurantBillDto extends PartialType(
  CreateRestaurantBillDto
) {}
