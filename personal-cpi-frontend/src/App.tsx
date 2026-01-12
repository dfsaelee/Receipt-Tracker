import { BrowserRouter, Routes, Route, Navigate } from 'react-router-dom';
import { AuthProvider } from './context/AuthContext';
import ProtectedRoute from './components/ProtectedRoute';
import LoginPage from './pages/LoginPage';
import RegisterPage from './pages/RegisterPage';
import VerifyEmailPage from './pages/VerifyEmailPage';
import UploadReceiptPage from './pages/UploadReceiptPage';
import DashBoardPage from './pages/DashBoardPage';
import ReceiptsPage from './pages/ReceiptsPage';
import WrappedPage from './pages/WrappedPage';
import Navbar from './components/Navbar';
// Import other pages as you create them

function App() {
  return (
    <AuthProvider>
      <BrowserRouter>
        <Routes>
          {/* Public routes */}
          <Route path="/login" element={<LoginPage />} />
          <Route path="/register" element={<RegisterPage />} />
          <Route path="/verify-email" element={<VerifyEmailPage />} />

          {/* Protected routes */}
          <Route
            path="/upload"
            element={
              <ProtectedRoute>
                <Navbar />
                <UploadReceiptPage />
              </ProtectedRoute>
            }
          />

          {/* TEMP: Dashboard without auth for testing */}
          <Route
            path="/dashboard"
            element={
              <>
                <Navbar />
                <DashBoardPage />
              </>
            }
          />

          {/* Receipts Archive Page */}
          <Route
            path="/receipts"
            element={
              <>
                <Navbar />
                <ReceiptsPage />
              </>
            }
          />

          {/* Wrapped Page */}
          <Route
            path="/wrapped"
            element={
              <ProtectedRoute>
                <WrappedPage />
              </ProtectedRoute>
            }
          />

          {/* Redirect root to login */}
          {/* <Route path="/" element={<Navigate to="/login" replace />} /> */}
          {/* TEMP: Redirect root to dashboard for testing */}
          <Route path="/" element={<Navigate to="/dashboard" replace />} />
        </Routes>
      </BrowserRouter>
    </AuthProvider>
  );
}

export default App;