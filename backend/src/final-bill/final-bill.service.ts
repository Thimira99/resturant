import { Injectable } from '@nestjs/common';
import { ReservationsService } from '../reservations/reservations.service';
import { RestaurantBillsService } from '../restaurant-bills/restaurant-bills.service';
import { AdditionalChargesService } from '../additional-charges/additional-charges.service';
import { CommissionsService } from '../commissions/commissions.service';

export interface FinalBillBreakdown {
  reservationNo: string;
  guestName: string;
  roomCharge: number;
  restaurantBillsTotal: number;
  additionalChargesTotal: number;
  grossTotal: number;
  advancePayment: number;
  roomCommission: number;
  restaurantCommission: number;
  totalCommissions: number;
  finalBalance: number;
}

@Injectable()
export class FinalBillService {
  constructor(
    private readonly reservationsService: ReservationsService,
    private readonly restaurantBillsService: RestaurantBillsService,
    private readonly additionalChargesService: AdditionalChargesService,
    private readonly commissionsService: CommissionsService
  ) {}

  // Computed fresh every time from the underlying collections -- never
  // cached/stored -- so it can never drift out of sync with a later-edited
  // bill, charge or commission. Cheap enough for a single-property resort's
  // data volume.
  async calculate(reservationId: string): Promise<FinalBillBreakdown> {
    const reservation = await this.reservationsService.findOne(reservationId);

    const [restaurantBillsTotal, additionalChargesTotal, commissionSums] =
      await Promise.all([
        this.restaurantBillsService.sumForReservation(reservationId),
        this.additionalChargesService.sumForReservation(reservationId),
        this.commissionsService.sumsForReservation(reservationId),
      ]);

    const grossTotal =
      reservation.roomCharge + restaurantBillsTotal + additionalChargesTotal;

    const totalCommissions = commissionSums.room + commissionSums.restaurant;

    const finalBalance =
      grossTotal - reservation.advancePayment - totalCommissions;

    return {
      reservationNo: reservation.reservationNo,
      guestName: reservation.guestName,
      roomCharge: reservation.roomCharge,
      restaurantBillsTotal,
      additionalChargesTotal,
      grossTotal,
      advancePayment: reservation.advancePayment,
      roomCommission: commissionSums.room,
      restaurantCommission: commissionSums.restaurant,
      totalCommissions,
      finalBalance,
    };
  }
}
