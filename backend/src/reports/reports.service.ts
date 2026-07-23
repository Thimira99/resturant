import { Injectable } from '@nestjs/common';
import { InjectModel } from '@nestjs/mongoose';
import { Model } from 'mongoose';
import { Reservation } from '../reservations/schemas/reservation.schema';
import { RestaurantBill } from '../restaurant-bills/schemas/restaurant-bill.schema';
import { AdditionalCharge } from '../additional-charges/schemas/additional-charge.schema';
import { Commission } from '../commissions/schemas/commission.schema';
import { Expense } from '../expenses/schemas/expense.schema';
import { CommissionType } from '../common/enums';

export interface MonthlyReport {
  period: { year: number; month: number; from: string; to: string };
  reservationReport: {
    totalReservations: number;
    totalCheckIns: number;
    totalCheckOuts: number;
  };
  revenueReport: {
    roomRevenue: number;
    restaurantRevenue: number;
    additionalCharges: number;
    grossRevenue: number;
  };
  commissionReport: {
    totalRoomCommissions: number;
    totalRestaurantCommissions: number;
    totalCommissions: number;
  };
  netRevenue: number;
  // Bonus, not part of the spec's Net Revenue formula (which is explicitly
  // Gross Revenue - Total Commissions with no expenses) -- shown
  // separately on the reports page so the two numbers are never confused.
  totalExpenses: number;
}

@Injectable()
export class ReportsService {
  constructor(
    @InjectModel(Reservation.name)
    private readonly reservationModel: Model<Reservation>,
    @InjectModel(RestaurantBill.name)
    private readonly restaurantBillModel: Model<RestaurantBill>,
    @InjectModel(AdditionalCharge.name)
    private readonly additionalChargeModel: Model<AdditionalCharge>,
    @InjectModel(Commission.name)
    private readonly commissionModel: Model<Commission>,
    @InjectModel(Expense.name) private readonly expenseModel: Model<Expense>
  ) {}

  // Revenue and reservation-activity figures are anchored on the stay's
  // check-in date (a common convention for small-property PMS reporting),
  // EXCEPT restaurant bills and additional charges, which use their own
  // billDate/date since walk-in restaurant customers may have no
  // reservation/check-in date at all.
  async monthly(year: number, month: number): Promise<MonthlyReport> {
    const from = new Date(Date.UTC(year, month - 1, 1, 0, 0, 0));
    const to = new Date(Date.UTC(year, month, 1, 0, 0, 0));

    const [
      totalReservations,
      totalCheckIns,
      totalCheckOuts,
      roomRevenueAgg,
      restaurantRevenueAgg,
      additionalChargesAgg,
      commissionAgg,
      expenseAgg,
    ] = await Promise.all([
      this.reservationModel.countDocuments({
        reservationDate: { $gte: from, $lt: to },
      }),
      this.reservationModel.countDocuments({
        actualCheckInAt: { $gte: from, $lt: to },
      }),
      this.reservationModel.countDocuments({
        actualCheckOutAt: { $gte: from, $lt: to },
      }),
      this.reservationModel.aggregate([
        { $match: { checkInDate: { $gte: from, $lt: to } } },
        { $group: { _id: null, total: { $sum: '$roomCharge' } } },
      ]),
      this.restaurantBillModel.aggregate([
        { $match: { billDate: { $gte: from, $lt: to } } },
        { $group: { _id: null, total: { $sum: '$totalBillAmount' } } },
      ]),
      this.additionalChargeModel.aggregate([
        { $match: { date: { $gte: from, $lt: to } } },
        { $group: { _id: null, total: { $sum: '$amount' } } },
      ]),
      this.commissionModel.aggregate([
        { $match: { date: { $gte: from, $lt: to } } },
        { $group: { _id: '$type', total: { $sum: '$commissionAmount' } } },
      ]),
      this.expenseModel.aggregate([
        { $match: { date: { $gte: from, $lt: to } } },
        { $group: { _id: null, total: { $sum: '$amount' } } },
      ]),
    ]);

    const roomRevenue = roomRevenueAgg[0]?.total ?? 0;
    const restaurantRevenue = restaurantRevenueAgg[0]?.total ?? 0;
    const additionalCharges = additionalChargesAgg[0]?.total ?? 0;
    const grossRevenue = roomRevenue + restaurantRevenue + additionalCharges;

    let totalRoomCommissions = 0;
    let totalRestaurantCommissions = 0;
    for (const row of commissionAgg) {
      if (row._id === CommissionType.ROOM) totalRoomCommissions = row.total;
      if (row._id === CommissionType.RESTAURANT)
        totalRestaurantCommissions = row.total;
    }
    const totalCommissions = totalRoomCommissions + totalRestaurantCommissions;

    const netRevenue = grossRevenue - totalCommissions;
    const totalExpenses = expenseAgg[0]?.total ?? 0;

    return {
      period: {
        year,
        month,
        from: from.toISOString(),
        to: to.toISOString(),
      },
      reservationReport: {
        totalReservations,
        totalCheckIns,
        totalCheckOuts,
      },
      revenueReport: {
        roomRevenue,
        restaurantRevenue,
        additionalCharges,
        grossRevenue,
      },
      commissionReport: {
        totalRoomCommissions,
        totalRestaurantCommissions,
        totalCommissions,
      },
      netRevenue,
      totalExpenses,
    };
  }
}
