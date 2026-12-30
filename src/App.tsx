import { Navigate, Route, Routes } from 'react-router-dom';
import { Layout } from './components/Layout';
import { HomePage } from './pages/HomePage';
import { CurriculumPage } from './pages/CurriculumPage';
import { MentorsPage } from './pages/MentorsPage';
import { PricingPage } from './pages/PricingPage';
import { BookingPage } from './pages/BookingPage';

export default function App() {
  return (
    <Routes>
      <Route element={<Layout />}>
        <Route path="/" element={<HomePage />} />
        <Route path="/curriculum" element={<CurriculumPage />} />
        <Route path="/mentors" element={<MentorsPage />} />
        <Route path="/pricing" element={<PricingPage />} />
        <Route path="/book" element={<BookingPage />} />
        <Route path="*" element={<Navigate to="/" replace />} />
      </Route>
    </Routes>
  );
}
