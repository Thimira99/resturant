import { Module } from '@nestjs/common';
import { MongooseModule } from '@nestjs/mongoose';
import { AdditionalChargesService } from './additional-charges.service';
import { AdditionalChargesController } from './additional-charges.controller';
import {
  AdditionalCharge,
  AdditionalChargeSchema,
} from './schemas/additional-charge.schema';

@Module({
  imports: [
    MongooseModule.forFeature([
      { name: AdditionalCharge.name, schema: AdditionalChargeSchema },
    ]),
  ],
  controllers: [AdditionalChargesController],
  providers: [AdditionalChargesService],
  exports: [MongooseModule, AdditionalChargesService],
})
export class AdditionalChargesModule {}
