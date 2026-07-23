import { Routes, Route } from 'react-router-dom';
import { ProtectedRoute } from './components/ProtectedRoute';
import { Layout } from './components/Layout';
import Login from './pages/Login';
import Dashboard from './pages/Dashboard';
import ReservationsList from './pages/reservations/ReservationsList';
import ReservationForm from './pages/reservations/ReservationForm';
import ReservationDetail from './pages/reservations/ReservationDetail';
import RestaurantBillsPage from './pages/RestaurantBillsPage';
import ExpensesPage from './pages/ExpensesPage';
import ReportsPage from './pages/ReportsPage';

export default function App() {
  return (
    <Routes>
      <Route path="/login" element={<Login />} />

      <Route element={<ProtectedRoute />}>
        <Route element={<Layout />}>
          <Route path="/" element={<Dashboard />} />
          <Route path="/reservations" element={<ReservationsList />} />
          <Route path="/reservations/new" element={<ReservationForm />} />
          <Route
            path="/reservations/:id/edit"
            element={<ReservationForm />}
          />
          <Route path="/reservations/:id" element={<ReservationDetail />} />
          <Route path="/restaurant-bills" element={<RestaurantBillsPage />} />
          <Route path="/expenses" element={<ExpensesPage />} />
          <Route path="/reports" element={<ReportsPage />} />
        </Route>
      </Route>
    </Routes>
  );
}
