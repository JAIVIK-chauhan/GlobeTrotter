import { Routes, Route, Navigate } from 'react-router-dom';
import ProtectedRoute from './components/ProtectedRoute';
import AppLayout from './layouts/AppLayout';
import AuthPage from './pages/AuthPage';
import Dashboard from './pages/Dashboard';
import Trips from './pages/Trips';
import NewTrip from './pages/NewTrip';
import TripWorkspace from './pages/TripWorkspace';
import Discover from './pages/Discover';
import SimplePage from './pages/SimplePage';
export default function App() {
 return <Routes><Route path="/login" element={<AuthPage mode="login"/>}/><Route path="/signup" element={<AuthPage mode="signup"/>}/><Route element={<ProtectedRoute><AppLayout/></ProtectedRoute>}><Route path="/dashboard" element={<Dashboard/>}/><Route path="/trips" element={<Trips/>}/><Route path="/trips/new" element={<NewTrip/>}/><Route path="/trips/:id" element={<TripWorkspace/>}/><Route path="/discover" element={<Discover/>}/><Route path="/calendar" element={<SimplePage title="Calendar" text="Your travel dates will appear here as you create trips."/>}/><Route path="/saved" element={<SimplePage title="Saved places" text="Save destinations from Discover to revisit them here."/>}/><Route path="/profile" element={<SimplePage title="Your profile" text="Personalize your travel preferences and profile."/>}/></Route><Route path="*" element={<Navigate to="/dashboard" replace/>}/></Routes>;
}
