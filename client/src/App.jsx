import {
  BrowserRouter,
  Routes,
  Route,
  Navigate
} from "react-router-dom";

import ChatWidget from "./components/ChatWidget";
import AgentDashboard from "./components/AgentDashboard";
import Login from "./components/Login";
import ProtectedRoute from "./components/ProtectedRoute";

import { AuthProvider, useAuth } from "./context/AuthContext";

// Customer homepage
function Home() {
  return (
    <div className="min-h-screen bg-slate-100">
      <div className="max-w-5xl mx-auto px-6 py-20 text-center">
        <h1 className="text-4xl font-bold text-slate-800">
          Welcome to Our Website
        </h1>

        <p className="text-slate-500 mt-4">
          Have questions? Our support team is ready to help you.
        </p>

        <div className="mt-10 inline-flex items-center gap-2 bg-white px-5 py-3 rounded-full shadow-sm">
          <span className="w-2 h-2 bg-green-500 rounded-full"></span>

          <span className="text-sm text-slate-600">
            Customer support is available
          </span>
        </div>
      </div>

      <ChatWidget />
    </div>
  );
}

// Prevent logged-in users from visiting login again
function PublicLoginRoute() {
  const { user, loading } = useAuth();

  if (loading) {
    return (
      <div className="min-h-screen flex items-center justify-center bg-slate-100">
        <p className="text-slate-500 font-medium">
          Checking authentication...
        </p>
      </div>
    );
  }

  if (user) {
    return <Navigate to="/support" replace />;
  }

  return <Login />;
}

// Application routes
function AppRoutes() {
  return (
    <Routes>
      {/* Public customer website */}
      <Route path="/" element={<Home />} />

      {/* Agent login */}
      <Route
        path="/login"
        element={<PublicLoginRoute />}
      />

      {/* Protected support dashboard */}
      <Route
        path="/support"
        element={
          <ProtectedRoute>
            <AgentDashboard />
          </ProtectedRoute>
        }
      />

      {/* Unknown routes */}
      <Route
        path="*"
        element={<Navigate to="/" replace />}
      />
    </Routes>
  );
}

function App() {
  return (
    <AuthProvider>
      <BrowserRouter>
        <AppRoutes />
      </BrowserRouter>
    </AuthProvider>
  );
}

export default App;
