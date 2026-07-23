// Mirrors backend/src/common/enums.ts -- kept as plain string unions since
// the frontend can't import the NestJS backend's TypeScript files
// directly. Keep these two files in sync if you ever add/rename a choice.

export const CABANAS = ['Cabana 1', 'Cabana 2', 'Cabana 3'] as const;
export type Cabana = (typeof CABANAS)[number];

export const BOOKING_SOURCES = [
  'Direct',
  'Booking.com',
  'Agent',
  'Other',
] as const;
export type BookingSource = (typeof BOOKING_SOURCES)[number];

export const RESERVATION_STATUSES = [
  'Pending',
  'Confirmed',
  'Checked In',
  'Checked Out',
  'Cancelled',
] as const;
export type ReservationStatus = (typeof RESERVATION_STATUSES)[number];

export const PAYMENT_STATUSES = ['Paid', 'Unpaid', 'Partially Paid'] as const;
export type PaymentStatus = (typeof PAYMENT_STATUSES)[number];

export const ADDITIONAL_CHARGE_TYPES = [
  'BBQ',
  'Extra Bed',
  'Heater',
  'Laundry',
  'Transport',
  'Other',
] as const;
export type AdditionalChargeType = (typeof ADDITIONAL_CHARGE_TYPES)[number];

export type CommissionType = 'room' | 'restaurant';

export const EXPENSE_CATEGORIES = [
  'Cabana Maintenance',
  'Building Repairs',
  'Furniture & Equipment',
  'Restaurant Grocery Purchases',
  'Gas',
  'Cleaning Supplies',
  'Electricity',
  'Water',
  'Internet',
  'Staff Salaries',
  'Marketing & Advertising',
  'Transport',
  'Other Expenses',
] as const;
export type ExpenseCategory = (typeof EXPENSE_CATEGORIES)[number];

export interface Reservation {
  _id: string;
  reservationNo: string;
  reservationDate: string;
  guestName: string;
  contactNumber: string;
  cabana: Cabana;
  checkInDate: string;
  checkOutDate: string;
  roomCharge: number;
  advancePayment: number;
  balance: number;
  bookingSource: BookingSource;
  status: ReservationStatus;
  actualCheckInAt?: string;
  actualCheckOutAt?: string;
  createdAt: string;
  updatedAt: string;
}

export interface RestaurantBill {
  _id: string;
  billNo: string;
  reservationId?: string;
  billDate: string;
  totalBillAmount: number;
  paymentStatus: PaymentStatus;
  note?: string;
  createdAt: string;
}

export interface AdditionalCharge {
  _id: string;
  reservationId: string;
  chargeType: AdditionalChargeType;
  description?: string;
  amount: number;
  date: string;
}

export interface Commission {
  _id: string;
  reservationId: string;
  type: CommissionType;
  bookingSource?: BookingSource;
  commissionAmount: number;
  date: string;
}

export interface Expense {
  _id: string;
  category: ExpenseCategory;
  description?: string;
  amount: number;
  date: string;
  notes?: string;
}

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
  totalExpenses: number;
}
