import { Module } from '@nestjs/common';
import { ReportsService } from './reports.service';
import { ReportsController } from './reports.controller';
import { ReservationsModule } from '../reservations/reservations.module';
import { RestaurantBillsModule } from '../restaurant-bills/restaurant-bills.module';
import { AdditionalChargesModule } from '../additional-charges/additional-charges.module';
import { CommissionsModule } from '../commissions/commissions.module';
import { ExpensesModule } from '../expenses/expenses.module';

@Module({
  imports: [
    ReservationsModule,
    RestaurantBillsModule,
    AdditionalChargesModule,
    CommissionsModule,
    ExpensesModule,
  ],
  controllers: [ReportsController],
  providers: [ReportsService],
})
export class ReportsModule {}
