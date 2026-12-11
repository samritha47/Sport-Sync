import { Routes, Route, Navigate } from 'react-router-dom';
import { useAuth } from './context/AuthContext';
import Shell from './components/Shell';
import ProtectedRoute from './components/ProtectedRoute';
import Auth from './pages/Auth';
import Dashboard from './pages/Dashboard';
import Games from './pages/Games';
import CreateGame from './pages/CreateGame';
import Profile from './pages/Profile';
import Admin from './pages/Admin';
import Assistant from './pages/Assistant';
export default function App(){const {user,loading}=useAuth();if(loading)return <div className="loading">Loading SportSync…</div>;return <Routes><Route path="/login" element={user?<Navigate to="/dashboard"/>:<Auth mode="login"/>}/><Route path="/register" element={user?<Navigate to="/dashboard"/>:<Auth mode="register"/>}/><Route element={<ProtectedRoute><Shell/></ProtectedRoute>}><Route path="/dashboard" element={<Dashboard/>}/><Route path="/games" element={<Games/>}/><Route path="/create" element={<CreateGame/>}/><Route path="/profile" element={<Profile/>}/><Route path="/assistant" element={<Assistant/>}/><Route path="/admin" element={<ProtectedRoute admin><Admin/></ProtectedRoute>}/></Route><Route path="*" element={<Navigate to={user?'/dashboard':'/login'} replace/>}/></Routes>}
