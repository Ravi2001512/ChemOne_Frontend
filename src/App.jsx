import { lazy, Suspense, useEffect } from "react";
import { BrowserRouter, Routes, Route, Navigate } from "react-router-dom";
import { Analytics } from "@vercel/analytics/react";
import { Toaster } from "react-hot-toast";
import Decorations from "./components/Decorations";
import AutoLogout from "./components/AutoLogout";
import RouteBoundary, { RouteLoader } from "./components/RouteBoundary";
import Welcome from "./pages/welcome";

const LmsLayout = lazy(() => import("./components/LmsLayout"));
const Signup = lazy(() => import("./pages/Signup"));
const Login = lazy(() => import("./pages/Login"));
const ForgotPassword = lazy(() => import("./pages/ForgotPassword"));
const Settings = lazy(() => import("./pages/Settings"));

const AdminDashboard = lazy(() => import("./pages/Admin/AdminDashboard"));
const CreateSpotTest = lazy(() => import("./pages/Admin/CreateSpotTest"));
const DailyWorksheet = lazy(() => import("./pages/Admin/DailyWorksheet"));
const ManageSpotTest = lazy(() => import("./pages/Admin/ManageSpotTest"));
const ManageDailyWorksheet = lazy(() => import("./pages/Admin/ManageDailyWorksheet"));
const ManageStudents = lazy(() => import("./pages/Admin/ManageStudents"));
const ManageResults = lazy(() => import("./pages/Admin/ManageResults"));
const ChatWithAI = lazy(() => import("./pages/Admin/ChatWithAI"));
const ManageKnowledge = lazy(() => import("./pages/Admin/ManageKnowledge"));
const QRscanner = lazy(() => import("./pages/Admin/QRscanner"));
const LiveClass = lazy(() => import("./pages/Admin/LiveClass"));
const PaymentSettings = lazy(() => import("./pages/Admin/PaymentSettings"));
const ManagePaymentSlips = lazy(() => import("./pages/Admin/ManagePaymentSlips"));

const StudentDashboard = lazy(() => import("./pages/Student/StudentDashboard"));
const ViewSpotTest = lazy(() => import("./pages/Student/ViewSpotTest"));
const TakeSpotTest = lazy(() => import("./pages/Student/TakeSpotTest"));
const Dailyworksheet = lazy(() => import("./pages/Student/Dailyworksheet"));
const ViewPhysicalResults = lazy(() => import("./pages/Student/ViewPhysicalResults"));
const ChatBot = lazy(() => import("./pages/Student/ChatBot"));
const About = lazy(() => import("./pages/Student/About"));
const Qr = lazy(() => import("./pages/Student/Qr"));
const StudentLiveClass = lazy(() => import("./pages/Student/LiveClass"));
const OnlinePayment = lazy(() => import("./pages/Student/OnlinePayement"));
const GuestQrScanner = lazy(() => import("./pages/Student/GuestQrScanner"));

const isLocalHost =
  typeof window !== "undefined" &&
  ["localhost", "127.0.0.1", "::1"].includes(window.location.hostname);

const AdminRoute = ({ children }) => {
  const user = JSON.parse(sessionStorage.getItem("user") || "{}");
  const token = sessionStorage.getItem("token");

  if (!token || user.role !== "instructor") {
    return <Navigate to="/login" replace />;
  }
  return children;
};

const StudentRoute = ({ children }) => {
  const user = JSON.parse(sessionStorage.getItem("user") || "{}");
  const token = sessionStorage.getItem("token");

  if (!token) {
    return <Navigate to="/login" replace />;
  }

  if (user.role === "instructor") {
    return <Navigate to="/admin" replace />;
  }
  return children;
};

const GuestRestrictRoute = ({ children }) => {
  const user = JSON.parse(sessionStorage.getItem("user") || "{}");
  if (user.role === "guest") {
    return <Navigate to="/student" replace />;
  }
  return children;
};

function App() {
  useEffect(() => {
    // Dark mode only — always enable
    document.documentElement.classList.add("dark");
    localStorage.setItem("theme", "dark");
  }, []);

  return (
    <BrowserRouter>
      <Decorations>
        {!isLocalHost && <Analytics />}
        <AutoLogout />
        <Toaster
          position="top-center"
          reverseOrder={false}
          toastOptions={{
            style: {
              background: "rgba(10, 22, 42, 0.9)",
              color: "#f8fafc",
              border: "1px solid rgba(255, 255, 255, 0.12)",
              backdropFilter: "blur(18px)",
              borderRadius: "14px",
              fontFamily: '"Plus Jakarta Sans", "Noto Sans Sinhala", sans-serif',
              fontSize: "14px",
              boxShadow: "0 18px 46px rgba(0, 0, 0, 0.42)",
            },
            success: { iconTheme: { primary: "#34d399", secondary: "#050b18" } },
            error: { iconTheme: { primary: "#fb7185", secondary: "#050b18" } },
          }}
        />
        <RouteBoundary>
          <Suspense fallback={<RouteLoader />}>
            <Routes>
              <Route path="/" element={<Welcome />} />

              <Route element={<LmsLayout />}>
                <Route path="/login" element={<Login />} />
                <Route path="/forgot-password" element={<ForgotPassword />} />

                <Route path="/settings" element={<GuestRestrictRoute><Settings /></GuestRestrictRoute>} />

                <Route path="/admin" element={<AdminRoute><AdminDashboard /></AdminRoute>} />
                <Route path="/admin/signup" element={<AdminRoute><Signup /></AdminRoute>} />
                <Route path="/admin/chat-with-ai" element={<AdminRoute><ChatWithAI /></AdminRoute>} />
                <Route path="/admin/manage-knowledge" element={<AdminRoute><ManageKnowledge /></AdminRoute>} />
                <Route path="/admin/spot-test/create" element={<AdminRoute><CreateSpotTest /></AdminRoute>} />
                <Route path="/admin/spot-test/edit/:id" element={<AdminRoute><CreateSpotTest /></AdminRoute>} />
                <Route path="/admin/daily-worksheet" element={<AdminRoute><DailyWorksheet /></AdminRoute>} />
                <Route path="/admin/manage-spot-test" element={<AdminRoute><ManageSpotTest /></AdminRoute>} />
                <Route path="/admin/manage-daily-worksheet" element={<AdminRoute><ManageDailyWorksheet /></AdminRoute>} />
                <Route path="/admin/students" element={<AdminRoute><ManageStudents /></AdminRoute>} />
                <Route path="/admin/manage-results" element={<AdminRoute><ManageResults /></AdminRoute>} />
                <Route path="/admin/qr-scanner" element={<AdminRoute><QRscanner /></AdminRoute>} />
                <Route path="/admin/live-classes" element={<AdminRoute><LiveClass /></AdminRoute>} />
                <Route path="/admin/live-class" element={<AdminRoute><LiveClass /></AdminRoute>} />
                <Route path="/admin/payment-settings" element={<AdminRoute><PaymentSettings /></AdminRoute>} />
                <Route path="/admin/payment-slips" element={<AdminRoute><ManagePaymentSlips /></AdminRoute>} />

                <Route path="/student" element={<StudentDashboard />} />
                <Route path="/student/qr-scanner" element={<GuestQrScanner />} />
                <Route path="/student/live-classes" element={<GuestRestrictRoute><StudentLiveClass /></GuestRestrictRoute>} />
                <Route path="/student/online-payments" element={<StudentRoute><GuestRestrictRoute><OnlinePayment /></GuestRestrictRoute></StudentRoute>} />
                <Route path="/student/spot-test" element={<GuestRestrictRoute><ViewSpotTest /></GuestRestrictRoute>} />
                <Route path="/student/spot-test/:id" element={<GuestRestrictRoute><TakeSpotTest /></GuestRestrictRoute>} />
                <Route path="/student/daily-worksheet" element={<GuestRestrictRoute><Dailyworksheet /></GuestRestrictRoute>} />
                <Route path="/student/results" element={<GuestRestrictRoute><ViewPhysicalResults /></GuestRestrictRoute>} />
                <Route path="/student/ai-chatbot" element={<GuestRestrictRoute><ChatBot /></GuestRestrictRoute>} />
                <Route path="/student/about" element={<GuestRestrictRoute><About /></GuestRestrictRoute>} />
                <Route path="/student/qr" element={<StudentRoute><GuestRestrictRoute><Qr /></GuestRestrictRoute></StudentRoute>} />
              </Route>
            </Routes>
          </Suspense>
        </RouteBoundary>
      </Decorations>
    </BrowserRouter>
  );
}

export default App;
