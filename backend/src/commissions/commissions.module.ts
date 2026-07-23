import { Module } from '@nestjs/common';
import { MongooseModule } from '@nestjs/mongoose';
import { CommissionsService } from './commissions.service';
import { CommissionsController } from './commissions.controller';
import { Commission, CommissionSchema } from './schemas/commission.schema';

@Module({
  imports: [
    MongooseModule.forFeature([
      { name: Commission.name, schema: CommissionSchema },
    ]),
  ],
  controllers: [CommissionsController],
  providers: [CommissionsService],
  exports: [MongooseModule, CommissionsService],
})
export class CommissionsModule {}
