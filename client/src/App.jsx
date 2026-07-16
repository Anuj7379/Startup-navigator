import { BrowserRouter, Route, Routes } from "react-router-dom";
import { AppLayout } from "./layouts/AppLayout";
import { AdminRoute, ProtectedRoute, UserRoute } from "./components/ProtectedRoute";
import { Home } from "./pages/Home";
import { ExploreTopics } from "./pages/ExploreTopics";
import { TopicDetails } from "./pages/TopicDetails";
import { AISearch } from "./pages/AISearch";
import { Resources } from "./pages/Resources";
import { Dashboard } from "./pages/Dashboard";
import { Profile } from "./pages/Profile";
import { Login, Register, ForgotPassword, ResetPassword, VerifyEmail } from "./pages/Auth";
import { AdminDashboard } from "./pages/AdminDashboard";
import { About } from "./pages/About";
import { Contact } from "./pages/Contact";
import { NotFound } from "./pages/NotFound";

export default function App() {
  return (
    <BrowserRouter>
      <Routes>
        <Route element={<AppLayout />}>
          <Route index element={<Home />} />
          <Route path="topics" element={<ExploreTopics />} />
          <Route path="topics/:slug" element={<TopicDetails />} />
          <Route path="ai-search" element={<ProtectedRoute><AISearch /></ProtectedRoute>} />
          <Route path="resources" element={<Resources />} />
          <Route path="dashboard" element={<ProtectedRoute><Dashboard /></ProtectedRoute>} />
          <Route path="profile" element={<ProtectedRoute><Profile /></ProtectedRoute>} />
          <Route path="admin" element={<AdminRoute><AdminDashboard /></AdminRoute>} />
          <Route path="login" element={<Login />} />
          <Route path="register" element={<Register />} />
          <Route path="verify-email" element={<VerifyEmail />} />
          <Route path="forgot-password" element={<ForgotPassword />} />
          <Route path="reset-password/:token" element={<ResetPassword />} />
          <Route path="about" element={<About />} />
          <Route path="contact" element={<UserRoute><Contact /></UserRoute>} />
          <Route path="*" element={<NotFound />} />
        </Route>
      </Routes>
    </BrowserRouter>
  );
}
