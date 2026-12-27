import { useEffect, useState } from 'react';
import { Link, NavLink, Outlet } from 'react-router-dom';
import { Menu, X } from 'lucide-react';
import api from '../services/api';
import { useLanguage } from '../context/LanguageContext';

const navItems = [
  ['/', {en:'Home',ta:'முகப்பு',si:'මුල් පිටුව'}],
  ['/about',{en:'About',ta:'பள்ளியைப் பற்றி',si:'පාසල ගැන'}],
  ['/principal',{en:"Principal's Message",ta:'முதல்வர் செய்தி',si:'විදුහල්පතිගේ පණිවිඩය'}],
  ['/academics',{en:'Academics',ta:'கல்வி',si:'අධ්‍යාපනය'}],
  ['/staff',{en:'Staff',ta:'பணியாளர்கள்',si:'සේවක මණ්ඩලය'}],
  ['/news',{en:'News',ta:'செய்திகள்',si:'පුවත්'}],
  ['/events',{en:'Events',ta:'நிகழ்வுகள்',si:'සිදුවීම්'}],
  ['/achievements',{en:'Achievements',ta:'சாதனைகள்',si:'ජයග්‍රහණ'}],
  ['/announcements',{en:'Announcements',ta:'அறிவிப்புகள்',si:'නිවේදන'}],
  ['/gallery',{en:'Gallery',ta:'படத்தொகுப்பு',si:'ගැලරිය'}],
  ['/admissions',{en:'Admissions',ta:'சேர்க்கை',si:'ඇතුළත් වීම'}],
  ['/downloads',{en:'Downloads',ta:'பதிவிறக்கங்கள்',si:'බාගැනීම්'}],
  ['/contact',{en:'Contact',ta:'தொடர்பு',si:'සම්බන්ධතා'}]
];

export default function PublicLayout() {
  const { lang, changeLanguage } = useLanguage();
  const [settings, setSettings] = useState(null);
  const [open, setOpen] = useState(false);

  useEffect(() => {
    api.get('/public/settings').then(({ data }) => setSettings(data.data)).catch(() => {});
  }, []);

  const localized = (value) => value?.[lang] || value?.en || '';
  const schoolName = localized(settings?.schoolName) || 'My School';

  useEffect(() => {
    document.documentElement.lang = lang;
  }, [lang]);

  useEffect(() => {
    if (settings?.primaryColor) document.documentElement.style.setProperty('--school-primary', settings.primaryColor);
    if (settings?.secondaryColor) document.documentElement.style.setProperty('--school-secondary', settings.secondaryColor);
  }, [settings]);

  return (
    <div className="shell">
      <header className="public-nav">
        <div className="container nav-inner">
          <Link className="brand" to="/" onClick={() => setOpen(false)}>
            {settings?.logoMediaId?.url ? <img src={settings.logoMediaId.url} alt="" style={{width:42,height:42,borderRadius:12,objectFit:'cover'}}/> : <span className="brand-mark">O</span>}
            <span>{schoolName}</span>
          </Link>
          <nav className={`nav-links ${open ? 'open' : ''}`} aria-label="Primary navigation">
            {navItems.map(([path, label]) => <NavLink key={path} to={path} onClick={() => setOpen(false)}>{label[lang] || label.en}</NavLink>)}
          </nav>
          <div style={{ display:'flex', alignItems:'center', gap:8 }}>
            <select className="lang-select" value={lang} onChange={(e) => changeLanguage(e.target.value)} aria-label="Website language">
              <option value="en">English</option><option value="ta">தமிழ்</option><option value="si">සිංහල</option>
            </select>
            <button className="mobile-menu" type="button" onClick={() => setOpen(!open)} aria-label="Toggle menu">{open ? <X size={20}/> : <Menu size={20}/>}</button>
          </div>
        </div>
      </header>
      <main><Outlet context={{ settings, localized }} /></main>
      <footer className="footer">
        <div className="container">
          <div className="footer-grid">
            <div><h3>{schoolName}</h3><p>{localized(settings?.address)}</p></div>
            <div><h4>Explore</h4>{navItems.slice(1,6).map(([path,label]) => <p key={path}><Link to={path}>{label[lang] || label.en}</Link></p>)}</div>
            <div><h4>Contact</h4><p>{settings?.phone}</p><p>{settings?.email}</p></div>
          </div>
          <div className="footer-bottom">© {new Date().getFullYear()} {schoolName}. All rights reserved.</div>
        </div>
      </footer>
    </div>
  );
}
