import { Module } from '@nestjs/common';
import { ConfigModule } from '@nestjs/config';
import { MongooseModule } from '@nestjs/mongoose';

import { AuthModule } from './auth/auth.module';
import { ReservationsModule } from './reservations/reservations.module';
import { RestaurantBillsModule } from './restaurant-bills/restaurant-bills.module';
import { AdditionalChargesModule } from './additional-charges/additional-charges.module';
import { CommissionsModule } from './commissions/commissions.module';
import { FinalBillModule } from './final-bill/final-bill.module';
import { ExpensesModule } from './expenses/expenses.module';
import { ReportsModule } from './reports/reports.module';
import { CommonModule } from './common/common.module';

@Module({
  imports: [
    ConfigModule.forRoot({ isGlobal: true }),
    MongooseModule.forRoot(
      process.env.MONGODB_URI || 'mongodb://localhost:27017/cabana-billing'
    ),
    CommonModule,
    AuthModule,
    ReservationsModule,
    RestaurantBillsModule,
    AdditionalChargesModule,
    CommissionsModule,
    FinalBillModule,
    ExpensesModule,
    ReportsModule,
  ],
})
export class AppModule {}
