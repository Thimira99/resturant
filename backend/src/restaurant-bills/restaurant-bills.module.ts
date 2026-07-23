import { Module } from '@nestjs/common';
import { MongooseModule } from '@nestjs/mongoose';
import { RestaurantBillsService } from './restaurant-bills.service';
import { RestaurantBillsController } from './restaurant-bills.controller';
import {
  RestaurantBill,
  RestaurantBillSchema,
} from './schemas/restaurant-bill.schema';
import { CommonModule } from '../common/common.module';

@Module({
  imports: [
    MongooseModule.forFeature([
      { name: RestaurantBill.name, schema: RestaurantBillSchema },
    ]),
    CommonModule,
  ],
  controllers: [RestaurantBillsController],
  providers: [RestaurantBillsService],
  exports: [MongooseModule, RestaurantBillsService],
})
export class RestaurantBillsModule {}
