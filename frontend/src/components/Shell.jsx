import { NavLink, Outlet, useNavigate } from 'react-router-dom';
import { Activity, Compass, LayoutDashboard, PlusCircle, UserRound, Shield, LogOut, Bot } from 'lucide-react';
import { useAuth } from '../context/AuthContext';
export default function Shell() {
  const { user, logout } = useAuth(); const navigate = useNavigate();
  const links = [
    ['Dashboard', '/dashboard', LayoutDashboard], ['Explore games', '/games', Compass],
    ['Create game', '/create', PlusCircle], ['My profile', '/profile', UserRound],
    ['AI assistant', '/assistant', Bot]
  ];
  return <div className="app-shell">
    <aside className="sidebar">
      <div className="brand"><span className="brand-mark"><Activity size={21}/></span><span>sport<span className="brand-light">sync</span></span></div>
      <p className="side-label">WORKSPACE</p>
      <nav>{links.map(([label, to, Icon]) => <NavLink key={to} to={to} className={({isActive}) => `nav-item ${isActive?'active':''}`}><Icon size={18}/>{label}</NavLink>)}
      {user?.role === 'admin' && <NavLink to="/admin" className={({isActive}) => `nav-item ${isActive?'active':''}`}><Shield size={18}/>Admin panel</NavLink>}</nav>
      <div className="sidebar-bottom"><div className="mini-profile"><div className="avatar">{user?.name?.[0]?.toUpperCase() || 'S'}</div><div><b>{user?.name}</b><small>{user?.role || 'player'}</small></div></div><button className="logout" onClick={async()=>{await logout();navigate('/login')}}><LogOut size={16}/> Sign out</button></div>
    </aside>
    <main className="main-area"><header className="topbar"><div><span className="eyebrow">YOUR SPORTS COMMUNITY</span><h2>Good to see you, {user?.name?.split(' ')[0] || 'player'} 👋</h2></div><div className="top-actions"><span className="online-dot"/> <span>You're ready to play</span><div className="avatar">{user?.name?.[0]?.toUpperCase()}</div></div></header><div className="page-content"><Outlet/></div></main>
  </div>;
}
