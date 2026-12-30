import { useEffect, useState } from 'react';
import { Link, useOutletContext, useParams } from 'react-router-dom';
import api from '../../services/api';
import { useLanguage } from '../../context/LanguageContext';
import heroImage from '../../assets/hero.png';

const fallbackCopy = {
  about: { en:'About our school', ta:'எங்கள் பள்ளியைப் பற்றி', si:'අපගේ පාසල ගැන' },
  academics: { en:'Academic programmes', ta:'கல்வி திட்டங்கள்', si:'අධ්‍යාපන වැඩසටහන්' },
  staff: { en:'Our staff', ta:'எங்கள் பணியாளர்கள்', si:'අපගේ සේවක මණ්ඩලය' },
  news: { en:'News and announcements', ta:'செய்திகள் மற்றும் அறிவிப்புகள்', si:'පුවත් සහ නිවේදන' },
  announcement: { en:'Announcements', ta:'அறிவிப்புகள்', si:'නිවේදන' },
  event: { en:'School events', ta:'பள்ளி நிகழ்வுகள்', si:'පාසල් සිදුවීම්' },
  achievement: { en:'Our achievements', ta:'எங்கள் சாதனைகள்', si:'අපගේ ජයග්‍රහණ' },
  gallery: { en:'Photo gallery', ta:'புகைப்பட தொகுப்பு', si:'ඡායාරූප ගැලරිය' },
  document: { en:'Downloads', ta:'பதிவிறக்கங்கள்', si:'බාගැනීම්' },
  events: { en:'School events', ta:'பள்ளி நிகழ்வுகள்', si:'පාසල් සිදුවීම්' },
  achievements: { en:'Our achievements', ta:'எங்கள் சாதனைகள்', si:'අපගේ ජයග්‍රහණ' },
  gallery: { en:'Photo gallery', ta:'புகைப்பட தொகுப்பு', si:'ඡායාරූප ගැලරිය' },
  admissions: { en:'Admissions', ta:'சேர்க்கை', si:'බඳවා ගැනීම්' },
  downloads: { en:'Downloads', ta:'பதிவிறக்கங்கள்', si:'බාගැනීම්' },
  contact: { en:'Contact us', ta:'தொடர்பு கொள்ள', si:'අපව අමතන්න' }
};

export function PageHeader({ title, eyebrow }) {
  return <section className="page-header"><div className="container"><div className="eyebrow">{eyebrow}</div><h1>{title}</h1></div></section>;
}

export function ContentCard({ item }) {
  const firstMedia = item.media?.[0];
  return (
    <article className="card">
      {firstMedia?.url && <img src={firstMedia.url} alt={firstMedia.altText?.en || item.title} loading="lazy" />}
      <div className="card-body">
        {item.publishedAt && <div className="date">{new Date(item.publishedAt).toLocaleDateString()}</div>}
        <h3>{item.title}</h3>
        {item.staffRole && <p><strong>{item.staffRole}</strong></p>}
        <div className="content-body" dangerouslySetInnerHTML={{ __html: item.body?.slice(0,260) || '' }} />
        {item.eventStartAt && <p><strong>{new Date(item.eventStartAt).toLocaleString()}</strong></p>}
        {item.type === 'document' && item.media?.filter((media) => media.mimeType === 'application/pdf').map((media) =>
          <a className="btn btn-outline" key={media._id || media.url} href={media.url} target="_blank" rel="noreferrer">Download PDF</a>)}
        {(item.type === 'news' || item.type === 'event') && <Link className="btn btn-outline" to={`/${item.type === 'news' ? 'news' : 'events'}/${item.slug}`}>Read details</Link>}
      </div>
    </article>
  );
}

function usePublicContent(type) {
  const { lang } = useLanguage();
  const [items,setItems] = useState([]);
  const [loading,setLoading] = useState(true);
  useEffect(() => {
    setLoading(true);
    api.get('/public/content', { params: { type, lang } })
      .then(({ data }) => setItems(data.data))
      .catch(() => setItems([]))
      .finally(() => setLoading(false));
  }, [type,lang]);
  return {items,loading};
}

export function HomePage() {
  const { settings, localized } = useOutletContext();
  const { items, loading } = usePublicContent();
  const news = items.filter((x) => x.type === 'news').slice(0,3);
  const now = Date.now();
  const events = items.filter((x) => x.type === 'event' && (!x.eventStartAt || new Date(x.eventStartAt).getTime() >= now)).slice(0,3);
  const achievements = items.filter((x) => x.type === 'achievement').slice(0,4);
  const gallery = items.filter((x) => x.type === 'gallery').slice(0,4);
  return <>
    <section className="hero">
      <img className="hero-bg" src={heroImage} alt="School campus" />
      <div className="container hero-content">
        <div className="eyebrow">Learn • Grow • Lead</div>
        <h1>{localized(settings?.schoolName) || 'My School'}</h1>
        <p>A safe, inclusive and future-focused learning community for every learner.</p>
        <div style={{ display:'flex', gap:10, flexWrap:'wrap' }}>
          <Link className="btn btn-primary" to="/admissions">Explore admissions</Link>
          <Link className="btn" style={{ background:'white', color:'#173B6C' }} to="/about">Discover our school</Link>
        </div>
      </div>
    </section>
    <section className="section"><div className="container">
      <div className="eyebrow" style={{ color:'#9a7415' }}>Welcome</div>
      <h2 className="section-title">Education with purpose</h2>
      <p className="section-lead">We provide academic excellence, character formation and opportunities to explore talents through a balanced school programme.</p>
      <div className="grid-3">
        {[['Academic excellence','A strong programme designed to build knowledge and lifelong learning.'],['Whole-child growth','Arts, sport, leadership and service support confident development.'],['Community values','Respect, integrity and belonging guide every school day.']].map(([title,text]) =>
          <div className="card" key={title}><div className="card-body"><h3>{title}</h3><p>{text}</p></div></div>)}
      </div>
    </div></section>
    <section className="section section-soft"><div className="container">
      <h2 className="section-title">Latest news</h2>
      {loading ? <div className="loading">Loading…</div> : news.length ? <div className="grid-3">{news.map((item)=><ContentCard key={item.id} item={item}/>)}</div> : <div className="empty">No published news has been added yet.</div>}
    </div></section>
    <section className="section"><div className="container grid-2">
      <div><div className="eyebrow" style={{color:'#9a7415'}}>Principal's welcome</div><h2 className="section-title">A learning community for every child</h2><p className="section-lead">This fictional principal's message demonstrates the school leadership section. Administrators can replace it through the CMS.</p><Link className="btn btn-outline" to="/principal">Read the principal's message</Link></div>
      <div className="card"><img src="/images/staff/staff-principal.jpg" alt="Fictional demo principal" loading="lazy"/><div className="card-body"><h3>Sample Principal</h3><p>Fictional profile — not a real school employee.</p></div></div>
    </div></section>
    <section className="section section-soft"><div className="container grid-2"><div><h2 className="section-title">Our vision</h2><p className="section-lead">To build a caring, curious and confident learning community.</p></div><div><h2 className="section-title">Our mission</h2><p className="section-lead">To provide accessible learning, responsible citizenship and opportunities for every learner to grow.</p></div></div></section>
    <section className="section"><div className="container"><h2 className="section-title">Upcoming events</h2>
      {loading ? <div className="loading">Loading…</div> : events.length ? <div className="grid-3">{events.map((item)=><ContentCard key={item.id} item={item}/>)}</div> : <div className="empty">No upcoming events have been published.</div>}
    </div></section>
    <section className="section section-soft"><div className="container"><h2 className="section-title">Recent achievements</h2>{loading?<div className="loading">Loading…</div>:achievements.length?<div className="grid-3">{achievements.map((item)=><ContentCard key={item.id} item={item}/>)}</div>:<div className="empty">No published demo achievements are available.</div>}</div></section>
    <section className="section"><div className="container"><h2 className="section-title">Gallery preview</h2>{gallery.length?<div className="grid-3">{gallery.map((item)=><div className="card" key={item.id}>{item.media?.[0]?.url&&<img src={item.media[0].url} alt={item.title||'School gallery'} loading="lazy"/>}<div className="card-body"><h3>{item.title}</h3><Link to="/gallery" className="btn btn-outline">View gallery</Link></div></div>)}</div>:<div className="empty">No gallery categories have been published.</div>}</div></section>
  </>;
}

export function ListingPage({ type }) {
  const { lang } = useLanguage();
  const [preview,setPreview]=useState(null);
  const [category,setCategory]=useState('all');
  const label = fallbackCopy[type]?.[lang] || fallbackCopy[type]?.en || type;
  const { items, loading } = usePublicContent(type);
  return <>
    <PageHeader title={label} eyebrow="School life" />
    <section className="section"><div className="container">
      {type === 'event' && items.length > 0 && <div className="toolbar-actions" style={{marginBottom:18}}>
        <button type="button" className="btn btn-outline" onClick={()=>setCategory('all')}>All</button>
        <button type="button" className="btn btn-outline" onClick={()=>setCategory('upcoming')}>Upcoming</button>
        <button type="button" className="btn btn-outline" onClick={()=>setCategory('previous')}>Previous</button>
      </div>}
      {type === 'gallery' && items.length > 0 && <div className="toolbar-actions" style={{marginBottom:18}}>
        {['all',...items.map((item)=>item.slug)].map((slug)=><button type="button" className="btn btn-outline" key={slug} onClick={()=>setCategory(slug)}>{slug==='all'?'All categories':items.find((item)=>item.slug===slug)?.title}</button>)}
      </div>}
      {loading ? <div className="loading">Loading…</div> : items.length ? <div className="grid-3">{items
        .filter((item)=>type==='event'?(category==='all'||(category==='upcoming'?new Date(item.eventStartAt)>=new Date():new Date(item.eventStartAt)<new Date())):(type==='gallery'?(category==='all'||category===item.slug):true))
        .map((item)=> type === 'gallery'
        ? <button type="button" className="card" key={item.id} onClick={()=>setPreview(item)} style={{textAlign:'left',cursor:'zoom-in'}}>
            {item.media?.[0]?.url&&<img src={item.media[0].url} alt={item.media[0].altText?.[lang]||item.title} loading="lazy"/>}
            <div className="card-body"><h3>{item.title}</h3><p>{item.body?.replace(/<[^>]+>/g,'').slice(0,150)}</p></div>
          </button>
        : <ContentCard key={item.id} item={item}/>)}</div> : <div className="empty">No published {type} content is available.</div>}
      {preview&&<div role="dialog" aria-modal="true" onClick={()=>setPreview(null)} style={{position:'fixed',inset:0,zIndex:100,background:'rgba(7,20,38,.86)',display:'grid',placeItems:'center',padding:24}}>
        <div onClick={(event)=>event.stopPropagation()} style={{maxWidth:900,width:'100%',background:'white',borderRadius:14,overflow:'hidden'}}>
          {preview.media?.[0]?.url&&<img src={preview.media[0].url} alt={preview.media[0].altText?.[lang]||preview.title} style={{width:'100%',maxHeight:'70vh',objectFit:'contain',background:'#eef3f8'}}/>}
          <div className="card-body"><h3>{preview.title}</h3><button className="btn btn-outline" type="button" onClick={()=>setPreview(null)}>Close</button></div>
        </div>
      </div>}
    </div></section>
  </>;
}

export function AdmissionsPage() {
  const [sent,setSent] = useState(false);
  const [error,setError] = useState('');
  const [form,setForm] = useState({ guardianName:'', contact:'', grade:'', message:'' });
  const submit = async (e) => {
    e.preventDefault(); setError('');
    try { await api.post('/public/enquiries', form); setSent(true); setForm({ guardianName:'', contact:'', grade:'', message:'' }); }
    catch (err) { setError(err.response?.data?.message || 'Unable to submit the enquiry'); }
  };
  return <>
    <PageHeader title="Admissions" eyebrow="Join our community" />
    <section className="section"><div className="container grid-2">
      <div><h2 className="section-title">Admission enquiry</h2><p className="section-lead">Ask for information about available grades, required documents and the next steps.</p>
        <div className="card"><div className="card-body"><h3>General guidance</h3><p>Grade availability and required records should be confirmed with the school office before submitting an application.</p></div></div>
      </div>
      <form className="card card-body" onSubmit={submit}>
        {sent && <div className="alert alert-success">Your enquiry was submitted successfully.</div>}
        {error && <div className="alert alert-error">{error}</div>}
        <div className="field"><label>Guardian name</label><input required value={form.guardianName} onChange={e=>setForm({...form,guardianName:e.target.value})}/></div>
        <div className="field"><label>Phone or email</label><input required value={form.contact} onChange={e=>setForm({...form,contact:e.target.value})}/></div>
        <div className="field"><label>Target grade</label><input required value={form.grade} onChange={e=>setForm({...form,grade:e.target.value})}/></div>
        <div className="field"><label>Message</label><textarea required value={form.message} onChange={e=>setForm({...form,message:e.target.value})}/></div>
        <button className="btn btn-primary" type="submit">Submit enquiry</button>
      </form>
    </div></section>
  </>;
}

export function NewsDetailPage() {
  const { slug } = useParams();
  const { lang } = useLanguage();
  const [item,setItem]=useState(null); const [loading,setLoading]=useState(true);
  useEffect(()=>{api.get(`/public/content/news/${slug}`,{params:{lang}}).then(({data})=>setItem(data.data)).catch(()=>setItem(null)).finally(()=>setLoading(false));},[slug,lang]);
  if(loading)return <div className="loading">Loading…</div>;
  if(!item)return <><PageHeader title="News" eyebrow="Not found"/><div className="container section"><div className="empty">The published news item could not be found.</div></div></>;
  return <>
    <PageHeader title={item.title} eyebrow="Published news"/>
    <section className="section"><article className="container content-body">
      {item.publishedAt&&<div className="date">{new Date(item.publishedAt).toLocaleDateString()}</div>}
      {item.media?.[0]?.url&&<img style={{width:'100%',maxHeight:420,objectFit:'cover',borderRadius:14,margin:'20px 0'}} src={item.media[0].url} alt={item.media[0].altText?.[lang]||item.title}/>}
      <div dangerouslySetInnerHTML={{__html:item.body}}/>
    </article></section>
  </>;
}

export function EventDetailPage() {
  const { slug } = useParams();
  const { lang } = useLanguage();
  const [item,setItem]=useState(null); const [loading,setLoading]=useState(true);
  useEffect(()=>{api.get(`/public/content/event/${slug}`,{params:{lang}}).then(({data})=>setItem(data.data)).catch(()=>setItem(null)).finally(()=>setLoading(false));},[slug,lang]);
  if(loading)return <div className="loading">Loading…</div>;
  if(!item)return <><PageHeader title="Event" eyebrow="Not found"/><div className="container section"><div className="empty">The published event could not be found.</div></div></>;
  return <>
    <PageHeader title={item.title} eyebrow="School event"/>
    <section className="section"><article className="container content-body">
      {item.eventStartAt&&<div className="date">{new Date(item.eventStartAt).toLocaleString()}</div>}
      {item.media?.[0]?.url&&<img style={{width:'100%',maxHeight:420,objectFit:'cover',borderRadius:14,margin:'20px 0'}} src={item.media[0].url} alt={item.media[0].altText?.[lang]||item.title}/>}
      <div dangerouslySetInnerHTML={{__html:item.body}}/>
    </article></section>
  </>;
}

export function ContactPage() {
  const { settings, localized } = useOutletContext();
  return <>
    <PageHeader title="Contact us" eyebrow="We are here to help" />
    <section className="section"><div className="container grid-2">
      <div className="card"><div className="card-body"><h3>School office</h3><p>{localized(settings?.address)}</p><p>{settings?.phone}</p><p>{settings?.email}</p>
      {settings?.mapUrl && <a className="btn btn-outline" href={settings.mapUrl} target="_blank" rel="noreferrer">Open map</a>}</div></div>
      <div className="card"><div className="card-body"><h3>Admission enquiries</h3><p>For admission questions, please use the <Link to="/admissions">admissions enquiry form</Link>.</p></div></div>
    </div></section>
  </>;
}

export function GenericAboutPage({ type, slug, titleOverride }) {
  const { lang } = useLanguage();
  const { items, loading } = usePublicContent(type);
  const title = titleOverride?.[lang] || titleOverride?.en || fallbackCopy[type]?.[lang] || fallbackCopy[type]?.en || 'About';
  const filteredItems = slug ? items.filter((item) => item.slug === slug) : items;
  return <>
    <PageHeader title={title} eyebrow="Discover" />
    <section className="section"><div className="container">
      {loading ? <div className="loading">Loading…</div> : filteredItems.length ? <div className="grid-3">{filteredItems.map(item=><ContentCard key={item.id} item={item}/>)}</div> : <div className="empty">Published information will appear here once it is added in the CMS.</div>}
    </div></section>
  </>;
}
