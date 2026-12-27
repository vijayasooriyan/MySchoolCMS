import { Navigate, Route, Routes } from 'react-router-dom';
import PublicLayout from './layouts/PublicLayout';
import AdminLayout from './layouts/AdminLayout';
import { HomePage, ListingPage, AdmissionsPage, ContactPage, GenericAboutPage, NewsDetailPage, EventDetailPage } from './pages/public/PublicPages';
import { LoginPage, DashboardPage, ContentListPage, ContentEditorPage } from './pages/admin/AdminPages';
import { MediaPage, SettingsPage, EnquiriesPage } from './pages/admin/AdminUtilityPages';

export default function App() {
  return (
    <Routes>
      <Route element={<PublicLayout />}>
        <Route index element={<HomePage />} />
        <Route path="about" element={<GenericAboutPage type="page" slug="about-school" titleOverride={{en:'About our school',ta:'எங்கள் பள்ளியைப் பற்றி',si:'අපගේ පාසල ගැන'}}/>}/>
        <Route path="principal" element={<GenericAboutPage type="page" slug="principal-message" titleOverride={{en:"Principal's message",ta:'முதல்வர் செய்தி',si:'විදුහල්පතිගේ පණිවිඩය'}}/>}/>
        <Route path="academics" element={<GenericAboutPage type="page" slug="academics" titleOverride={{en:'Academics',ta:'கல்வி',si:'අධ්‍යාපනය'}}/>}/>
        <Route path="staff" element={<ListingPage type="staff"/>}/>
        <Route path="news" element={<ListingPage type="news"/>}/>
        <Route path="news/:slug" element={<NewsDetailPage/>}/>
        <Route path="announcements" element={<ListingPage type="announcement"/>}/>
        <Route path="events" element={<ListingPage type="event"/>}/>
        <Route path="events/:slug" element={<EventDetailPage/>}/>
        <Route path="achievements" element={<ListingPage type="achievement"/>}/>
        <Route path="gallery" element={<ListingPage type="gallery"/>}/>
        <Route path="admissions" element={<AdmissionsPage/>}/>
        <Route path="downloads" element={<ListingPage type="document"/>}/>
        <Route path="contact" element={<ContactPage/>}/>
      </Route>
      <Route path="/admin/login" element={<LoginPage/>}/>
      <Route path="/admin" element={<AdminLayout/>}>
        <Route index element={<DashboardPage/>}/>
        <Route path="content" element={<ContentListPage/>}/>
        <Route path="content/new" element={<ContentEditorPage/>}/>
        <Route path="content/:id" element={<ContentEditorPage/>}/>
        <Route path="media" element={<MediaPage/>}/>
        <Route path="settings" element={<SettingsPage/>}/>
        <Route path="enquiries" element={<EnquiriesPage/>}/>
      </Route>
      <Route path="*" element={<Navigate to="/" replace/>}/>
    </Routes>
  );
}
