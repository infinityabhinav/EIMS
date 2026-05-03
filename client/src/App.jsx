import { Navigate, Route, Routes } from "react-router-dom";
import LoginPage from "./pages/auth/LoginPage";
import RegisterPage from "./pages/auth/RegisterPage";
import StudentDashboard from "./pages/student/StudentDashboard";
import AvailableExams from "./pages/student/AvailableExams";
import TakeExam from "./pages/student/TakeExam";
import StudentResults from "./pages/student/StudentResults";
import IntegrityCheck from "./pages/student/IntegrityCheck";
import AdminDashboard from "./pages/admin/AdminDashboard";
import CreateExam from "./pages/admin/CreateExam";
import AddQuestions from "./pages/admin/AddQuestions";
import StudentList from "./pages/admin/StudentList";
import AdminResults from "./pages/admin/AdminResults";
import IntegrityMonitor from "./pages/admin/IntegrityMonitor";
import ActivityLogs from "./pages/admin/ActivityLogs";
import ViewQuestionPapers from "./pages/admin/ViewQuestionPapers";
import ProtectedRoute from "./routes/ProtectedRoute";
import RoleRoute from "./routes/RoleRoute";
import AppShell from "./components/layout/AppShell";
import { useAuth } from "./context/AuthContext";

const HomeRedirect = () => {
  const { user } = useAuth();
  if (user?.role === "admin") return <Navigate to="/admin/dashboard" replace />;
  return <Navigate to="/student/dashboard" replace />;
};

function App() {
  return (
    <Routes>
      <Route path="/login" element={<LoginPage />} />
      <Route path="/register" element={<RegisterPage />} />
      <Route
        path="/"
        element={
          <ProtectedRoute>
            <AppShell />
          </ProtectedRoute>
        }
      >
        <Route index element={<HomeRedirect />} />
        <Route path="student/dashboard" element={<RoleRoute allowedRoles={["student"]}><StudentDashboard /></RoleRoute>} />
        <Route path="student/exams" element={<RoleRoute allowedRoles={["student"]}><AvailableExams /></RoleRoute>} />
        <Route path="student/exam/:id" element={<RoleRoute allowedRoles={["student"]}><TakeExam /></RoleRoute>} />
        <Route path="student/results" element={<RoleRoute allowedRoles={["student"]}><StudentResults /></RoleRoute>} />
        <Route path="student/integrity" element={<RoleRoute allowedRoles={["student"]}><IntegrityCheck /></RoleRoute>} />
        <Route path="admin/dashboard" element={<RoleRoute allowedRoles={["admin"]}><AdminDashboard /></RoleRoute>} />
        <Route path="admin/create-exam" element={<RoleRoute allowedRoles={["admin"]}><CreateExam /></RoleRoute>} />
        <Route path="admin/add-questions" element={<RoleRoute allowedRoles={["admin"]}><AddQuestions /></RoleRoute>} />
        <Route path="admin/question-papers" element={<RoleRoute allowedRoles={["admin"]}><ViewQuestionPapers /></RoleRoute>} />
        <Route path="admin/students" element={<RoleRoute allowedRoles={["admin"]}><StudentList /></RoleRoute>} />
        <Route path="admin/results" element={<RoleRoute allowedRoles={["admin"]}><AdminResults /></RoleRoute>} />
        <Route path="admin/integrity" element={<RoleRoute allowedRoles={["admin"]}><IntegrityMonitor /></RoleRoute>} />
        <Route path="admin/logs" element={<RoleRoute allowedRoles={["admin"]}><ActivityLogs /></RoleRoute>} />
      </Route>
      <Route path="*" element={<Navigate to="/login" replace />} />
    </Routes>
  );
}

export default App;
