import { BrowserRouter, Routes, Route } from 'react-router-dom';
import { AuthProvider } from './contexts/AuthContext';
import { StudyBuddyProvider } from './contexts/StudyBuddyContext';
import ProtectedRoute from './components/ProtectedRoute';
import StudyBuddyBot from './components/StudyBuddyBot';
import StudyBuddyStudio from './components/StudyBuddyStudio';
import Landing from './pages/Landing';
import RoleSelect from './pages/RoleSelect';
import Login from './pages/Login';
import Signup from './pages/Signup';
import StudentDashboard from './pages/StudentDashboard';
import InstructorDashboard from './pages/InstructorDashboard';
import BrowseCourses from './pages/BrowseCourses';
import CreateCourse from './pages/CreateCourse';
import EditCourse from './pages/EditCourse';
import ManageLessons from './pages/ManageLessons';
import CourseLearning from './pages/CourseLearning';
import CourseDetail from './pages/CourseDetail';

function App() {
  return (
    <BrowserRouter>
      <AuthProvider>
        <StudyBuddyProvider>
        <Routes>
          <Route path="/" element={<Landing />} />
          <Route path="/role-select" element={<RoleSelect />} />
          <Route path="/login" element={<Login />} />
          <Route path="/signup" element={<Signup />} />
          <Route
            path="/student-dashboard"
            element={
              <ProtectedRoute allowedRole="student">
                <StudentDashboard />
              </ProtectedRoute>
            }
          />
          <Route
            path="/browse-courses"
            element={
              <ProtectedRoute allowedRole="student">
                <BrowseCourses />
              </ProtectedRoute>
            }
          />
          <Route
            path="/instructor-dashboard"
            element={
              <ProtectedRoute allowedRole="instructor">
                <InstructorDashboard />
              </ProtectedRoute>
            }
          />
          <Route
            path="/instructor/create-course"
            element={
              <ProtectedRoute allowedRole="instructor">
                <CreateCourse />
              </ProtectedRoute>
            }
          />
          <Route
            path="/instructor/edit-course/:courseId"
            element={
              <ProtectedRoute allowedRole="instructor">
                <EditCourse />
              </ProtectedRoute>
            }
          />
          <Route
            path="/instructor/course/:courseId/lessons"
            element={
              <ProtectedRoute allowedRole="instructor">
                <ManageLessons />
              </ProtectedRoute>
            }
          />
          <Route
            path="/course/:courseId/learn"
            element={
              <ProtectedRoute allowedRole="student">
                <CourseLearning />
              </ProtectedRoute>
            }
          />
          <Route
            path="/course/:courseId"
            element={
              <ProtectedRoute allowedRole="student">
                <CourseDetail />
              </ProtectedRoute>
            }
          />
        </Routes>
        <StudyBuddyBot />
        <StudyBuddyStudio />
        </StudyBuddyProvider>
      </AuthProvider>
    </BrowserRouter>
  );
}

export default App;

