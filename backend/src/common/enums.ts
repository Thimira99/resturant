// Central place for every fixed-choice field in the spec, so the frontend
// dropdowns and backend validation always agree with each other (both
// import from here indirectly -- the frontend has its own copy of these
// literal string unions since it can't import backend TS files directly,
// but the values must be kept identical).

export enum Cabana {
  CABANA_1 = 'Cabana 1',
  CABANA_2 = 'Cabana 2',
  CABANA_3 = 'Cabana 3',
}

export enum BookingSource {
  DIRECT = 'Direct',
  BOOKING_COM = 'Booking.com',
  AGENT = 'Agent',
  OTHER = 'Other',
}

export enum ReservationStatus {
  PENDING = 'Pending',
  CONFIRMED = 'Confirmed',
  CHECKED_IN = 'Checked In',
  CHECKED_OUT = 'Checked Out',
  CANCELLED = 'Cancelled',
}

export enum PaymentStatus {
  PAID = 'Paid',
  UNPAID = 'Unpaid',
  PARTIALLY_PAID = 'Partially Paid',
}

export enum AdditionalChargeType {
  BBQ = 'BBQ',
  EXTRA_BED = 'Extra Bed',
  HEATER = 'Heater',
  LAUNDRY = 'Laundry',
  TRANSPORT = 'Transport',
  OTHER = 'Other',
}

export enum CommissionType {
  ROOM = 'room',
  RESTAURANT = 'restaurant',
}

export enum ExpenseCategory {
  CABANA_MAINTENANCE = 'Cabana Maintenance',
  BUILDING_REPAIRS = 'Building Repairs',
  FURNITURE_EQUIPMENT = 'Furniture & Equipment',
  RESTAURANT_GROCERY_PURCHASES = 'Restaurant Grocery Purchases',
  GAS = 'Gas',
  CLEANING_SUPPLIES = 'Cleaning Supplies',
  ELECTRICITY = 'Electricity',
  WATER = 'Water',
  INTERNET = 'Internet',
  STAFF_SALARIES = 'Staff Salaries',
  MARKETING_ADVERTISING = 'Marketing & Advertising',
  TRANSPORT = 'Transport',
  OTHER_EXPENSES = 'Other Expenses',
}
