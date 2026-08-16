import { Routes, Route } from "react-router-dom";
import Navbar from "./components/common/Navbar";
import Footer from "./components/common/Footer";
import Home from "./pages/public/Home"; // import the real Home page
import About from "./pages/public/About";
import Courses from "./pages/public/Courses";
import CourseDetails from "./pages/public/CourseDetails";
import Contact from "./pages/public/Contact";
import { auth } from "./firebase/config";
import Register from "./pages/auth/Register";
import Login from "./pages/auth/Login";
import ForgotPassword from "./pages/auth/ForgotPassword";
import ProtectedRoute from "./routes/ProtectedRoute";
import Profile from "./pages/student/Profile";
import AdminRoute from "./routes/AdminRoute";
import Dashboard from "./pages/admin/Dashboard";
import ManageCategories from "./pages/admin/ManageCategories";
import ManageCourses from "./pages/admin/ManageCourses";
import CourseForm from "./pages/admin/CourseForm";
import ManageUsers from "./pages/admin/ManageUsers";
import ViewMessages from "./pages/admin/ViewMessages";
import ScrollToTop from "./components/common/ScrollToTop";
import Learn from "./pages/student/Learn";

function App() {
  return (
    <div className="min-h-screen flex flex-col">
      <ScrollToTop />
      <Navbar />
      <main className="flex-1">
        <Routes>
          <Route path="/" element={<Home />} /> {/* use real Home component now */}
          <Route path="/about" element={<About />} />
          <Route path="/courses" element={<Courses />} />
          <Route path="/courses/:id" element={<CourseDetails />} />
          <Route path="/courses/:id/learn" element={<ProtectedRoute><Learn /></ProtectedRoute>}/>
          <Route path="/contact" element={<Contact />} />
          <Route path="/register" element={<Register />} />
          <Route path="/login" element={<Login />} />
          <Route path="/forgot-password" element={<ForgotPassword />} />
          <Route path="/profile"element={<ProtectedRoute><Profile /></ProtectedRoute>}/>
          <Route path="/admin" element={<AdminRoute><Dashboard /></AdminRoute>} />
          <Route path="/admin/categories" element={<AdminRoute><ManageCategories /></AdminRoute>} />
          <Route path="/admin/courses" element={<AdminRoute><ManageCourses /></AdminRoute>} />
          <Route path="/admin/courses/new" element={<AdminRoute><CourseForm /></AdminRoute>} />
          <Route path="/admin/courses/edit/:id" element={<AdminRoute><CourseForm /></AdminRoute>} />
          <Route path="/admin/users" element={<AdminRoute><ManageUsers /></AdminRoute>} />
          <Route path="/admin/messages" element={<AdminRoute><ViewMessages /></AdminRoute>} />
        </Routes>
      </main>
      <Footer />
    </div>
  );
}
export default App;