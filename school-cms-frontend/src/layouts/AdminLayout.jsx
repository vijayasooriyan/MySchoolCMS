import { Link, NavLink, Outlet, Navigate } from 'react-router-dom';
import { LayoutDashboard, FileText, Image, Settings, Mail, LogOut, ExternalLink } from 'lucide-react';
import { useAuth } from '../context/AuthContext';

export default function AdminLayout() {
  const { admin, logout } = useAuth();
  if (!admin) return <Navigate to="/admin/login" replace />;
  const items = [
    ['/admin', LayoutDashboard, 'Dashboard'], ['/admin/content', FileText, 'Content'],
    ['/admin/media', Image, 'Media'], ['/admin/settings', Settings, 'Settings'], ['/admin/enquiries', Mail, 'Enquiries']
  ];
  return (
    <div className="admin-layout">
      <aside className="admin-sidebar">
        <div className="admin-logo"><div className="brand-mark" style={{ width:38,height:38 }}>O</div><span>CMS</span></div>
        <nav className="admin-nav">
          {items.map(([path,Icon,label]) => <NavLink end={path === '/admin'} key={path} to={path}><Icon size={18}/><span>{label}</span></NavLink>)}
        </nav>
      </aside>
      <div className="admin-main">
        <header className="admin-topbar">
          <strong>My School CMS</strong>
          <div style={{ display:'flex', alignItems:'center', gap:10 }}>
            <Link className="icon-btn" to="/" title="View website"><ExternalLink size={17}/></Link>
            <button className="icon-btn" type="button" title="Sign out" onClick={logout}><LogOut size={17}/></button>
          </div>
        </header>
        <main className="admin-content"><Outlet/></main>
      </div>
    </div>
  );
}
