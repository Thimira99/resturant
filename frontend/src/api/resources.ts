import { api } from './client';
import {
  AdditionalCharge,
  Commission,
  Expense,
  FinalBillBreakdown,
  MonthlyReport,
  Reservation,
  RestaurantBill,
} from '../types';

// Thin wrappers around the REST endpoints -- one function per backend
// route, so pages never construct URLs/paths themselves.

export const reservationsApi = {
  list: (params?: Record<string, string | undefined>) =>
    api
      .get<Reservation[]>('/reservations', { params })
      .then((r) => r.data),
  get: (id: string) =>
    api.get<Reservation>(`/reservations/${id}`).then((r) => r.data),
  create: (payload: Partial<Reservation>) =>
    api.post<Reservation>('/reservations', payload).then((r) => r.data),
  update: (id: string, payload: Partial<Reservation>) =>
    api
      .patch<Reservation>(`/reservations/${id}`, payload)
      .then((r) => r.data),
  remove: (id: string) => api.delete(`/reservations/${id}`),
  checkIn: (id: string) =>
    api.post<Reservation>(`/reservations/${id}/check-in`).then((r) => r.data),
  checkOut: (id: string) =>
    api
      .post<Reservation>(`/reservations/${id}/check-out`)
      .then((r) => r.data),
  confirm: (id: string) =>
    api.post<Reservation>(`/reservations/${id}/confirm`).then((r) => r.data),
  cancel: (id: string) =>
    api.post<Reservation>(`/reservations/${id}/cancel`).then((r) => r.data),
  finalBill: (id: string) =>
    api
      .get<FinalBillBreakdown>(`/reservations/${id}/final-bill`)
      .then((r) => r.data),
};

export const restaurantBillsApi = {
  list: (reservationId?: string) =>
    api
      .get<RestaurantBill[]>('/restaurant-bills', {
        params: reservationId ? { reservationId } : undefined,
      })
      .then((r) => r.data),
  create: (payload: Partial<RestaurantBill>) =>
    api
      .post<RestaurantBill>('/restaurant-bills', payload)
      .then((r) => r.data),
  update: (id: string, payload: Partial<RestaurantBill>) =>
    api
      .patch<RestaurantBill>(`/restaurant-bills/${id}`, payload)
      .then((r) => r.data),
  remove: (id: string) => api.delete(`/restaurant-bills/${id}`),
};

export const additionalChargesApi = {
  list: (reservationId?: string) =>
    api
      .get<AdditionalCharge[]>('/additional-charges', {
        params: reservationId ? { reservationId } : undefined,
      })
      .then((r) => r.data),
  create: (payload: Partial<AdditionalCharge>) =>
    api
      .post<AdditionalCharge>('/additional-charges', payload)
      .then((r) => r.data),
  update: (id: string, payload: Partial<AdditionalCharge>) =>
    api
      .patch<AdditionalCharge>(`/additional-charges/${id}`, payload)
      .then((r) => r.data),
  remove: (id: string) => api.delete(`/additional-charges/${id}`),
};

export const commissionsApi = {
  list: (params?: { reservationId?: string; type?: string }) =>
    api
      .get<Commission[]>('/commissions', { params })
      .then((r) => r.data),
  create: (payload: Partial<Commission>) =>
    api.post<Commission>('/commissions', payload).then((r) => r.data),
  update: (id: string, payload: Partial<Commission>) =>
    api.patch<Commission>(`/commissions/${id}`, payload).then((r) => r.data),
  remove: (id: string) => api.delete(`/commissions/${id}`),
};

export const expensesApi = {
  list: (params?: Record<string, string | undefined>) =>
    api.get<Expense[]>('/expenses', { params }).then((r) => r.data),
  create: (payload: Partial<Expense>) =>
    api.post<Expense>('/expenses', payload).then((r) => r.data),
  update: (id: string, payload: Partial<Expense>) =>
    api.patch<Expense>(`/expenses/${id}`, payload).then((r) => r.data),
  remove: (id: string) => api.delete(`/expenses/${id}`),
};

export const reportsApi = {
  monthly: (year: number, month: number) =>
    api
      .get<MonthlyReport>('/reports/monthly', { params: { year, month } })
      .then((r) => r.data),
};
