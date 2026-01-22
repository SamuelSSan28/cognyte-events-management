import { BrowserRouter, Routes, Route, Navigate } from 'react-router-dom'
import { AuthProvider } from '@/presentation/contexts/AuthContext'
import { EventProvider } from '@/presentation/contexts/EventContext'
import Login from '@/presentation/pages/Login'
import EventsList from '@/presentation/pages/EventsList'
import EventDetails from '@/presentation/pages/EventDetails'
import ProtectedRoute from '@/presentation/components/ProtectedRoute'
import { Toaster } from '@/presentation/components/ui/toaster'

function App() {
  return (
    <AuthProvider>
      <EventProvider>
        <BrowserRouter>
          <Routes>
            <Route path="/login" element={<Login />} />
            <Route
              path="/events"
              element={
                <ProtectedRoute>
                  <EventsList />
                </ProtectedRoute>
              }
            />
            <Route
              path="/events/:id"
              element={
                <ProtectedRoute>
                  <EventDetails />
                </ProtectedRoute>
              }
            />
            <Route path="/" element={<Navigate to="/events" replace />} />
          </Routes>
          <Toaster />
        </BrowserRouter>
      </EventProvider>
    </AuthProvider>
  )
}

export default App
