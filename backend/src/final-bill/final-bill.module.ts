import { Module } from '@nestjs/common';
import { FinalBillService } from './final-bill.service';
import { FinalBillController } from './final-bill.controller';
import { ReservationsModule } from '../reservations/reservations.module';
import { RestaurantBillsModule } from '../restaurant-bills/restaurant-bills.module';
import { AdditionalChargesModule } from '../additional-charges/additional-charges.module';
import { CommissionsModule } from '../commissions/commissions.module';

@Module({
  imports: [
    ReservationsModule,
    RestaurantBillsModule,
    AdditionalChargesModule,
    CommissionsModule,
  ],
  controllers: [FinalBillController],
  providers: [FinalBillService],
  exports: [FinalBillService],
})
export class FinalBillModule {}
