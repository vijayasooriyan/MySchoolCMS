import { useEffect, useState } from 'react';
import { useNavigate, useParams, Navigate } from 'react-router-dom';
import { Plus, Search, Edit, Trash2, Eye, Upload, CheckCircle } from 'lucide-react';
import api from '../../services/api';
import { useAuth } from '../../context/AuthContext';

export function LoginPage() {
  const { admin, login } = useAuth();
  const navigate = useNavigate();
  const [form,setForm] = useState({ email:'', password:'' });
  const [error,setError] = useState('');
  const [loading,setLoading] = useState(false);
  if (admin) return <Navigate to="/admin" replace />;
  const submit = async (e) => {
    e.preventDefault(); setError(''); setLoading(true);
    try { await login(form.email,form.password); navigate('/admin'); }
    catch (err) { setError(err.response?.data?.message || 'Login failed'); }
    finally { setLoading(false); }
  };
  return <div className="login-page"><form className="login-card" onSubmit={submit}>
    <div className="brand-mark" style={{ marginBottom:16 }}>O</div><h1 style={{ margin:'0 0 8px', color:'#173B6C' }}>Administrator sign in</h1>
    <p style={{ color:'#718096', marginBottom:24 }}>Access the My School CMS.</p>
    {error && <div className="alert alert-error">{error}</div>}
    <div className="field"><label>Email address</label><input type="email" required value={form.email} onChange={e=>setForm({...form,email:e.target.value})}/></div>
    <div className="field"><label>Password</label><input type="password" required value={form.password} onChange={e=>setForm({...form,password:e.target.value})}/></div>
    <button className="btn btn-primary" style={{ width:'100%' }} disabled={loading}>{loading ? 'Signing in…' : 'Sign in'}</button>
  </form></div>;
}

export function DashboardPage() {
  const [content,setContent] = useState([]);
  const [enquiries,setEnquiries] = useState([]);
  const [loading,setLoading] = useState(true);
  const [error,setError] = useState('');
  useEffect(() => {
    Promise.all([api.get('/admin/content'),api.get('/admin/enquiries')])
      .then(([c,e]) => { setContent(c.data.data); setEnquiries(e.data.data); })
      .catch((err) => setError(err.response?.data?.message || 'Unable to load dashboard data.'))
      .finally(() => setLoading(false));
  }, []);
  const stats = [
    ['Total content',content.length],['Published',content.filter(x=>x.status==='published').length],
    ['Draft',content.filter(x=>x.status==='draft').length],['New enquiries',enquiries.filter(x=>x.status==='new').length]
  ];
  return <>
    <h1 style={{ margin:'0 0 20px', color:'#173B6C' }}>Dashboard</h1>
    {loading ? <div className="loading">Loading dashboard…</div> : error ? <div className="alert alert-error">{error}</div> : <>
      <div className="stats">{stats.map(([label,value]) => <div className="stat" key={label}><span>{label}</span><strong>{value}</strong></div>)}</div>
      <h2 style={{ marginTop:30,color:'#173B6C' }}>Recently updated content</h2>
      <div className="table-wrap"><table><thead><tr><th>Title</th><th>Type</th><th>Status</th><th>Updated</th></tr></thead><tbody>
        {content.slice(0,8).map(item => <tr key={item._id}><td>{item.title?.en}</td><td>{item.type}</td><td><span className={`badge badge-${item.status}`}>{item.status}</span></td><td>{new Date(item.updatedAt).toLocaleDateString()}</td></tr>)}
      </tbody></table>{!content.length && <div className="empty">No content exists yet.</div>}</div>
    </>}
  </>;
}

export function ContentListPage() {
  const navigate = useNavigate();
  const [items,setItems] = useState([]); const [loading,setLoading]=useState(true);
  const [search,setSearch]=useState(''); const [type,setType]=useState('');
  const [error,setError]=useState('');
  const load=async()=>{ setLoading(true); setError(''); const params={}; if(search) params.search=search; if(type) params.type=type; try { const {data}=await api.get('/admin/content',{params}); setItems(data.data); } catch(err) { setError(err.response?.data?.message||'Unable to load content'); } finally { setLoading(false); } };
  useEffect(()=>{ load(); },[search,type]);
  const remove = async (item) => { if (!window.confirm(`Delete "${item.title?.en}"?`)) return; try { await api.delete(`/admin/content/${item._id}`); load(); } catch(err) { setError(err.response?.data?.message||'Unable to delete content'); } };
  const toggle = async (item) => { try { await api.patch(`/admin/content/${item._id}/status`, { status: item.status === 'published' ? 'draft' : 'published' }); load(); } catch(err) { setError(err.response?.data?.message||'Unable to update content status'); } };
  return <>
    <h1 style={{ margin:'0 0 20px', color:'#173B6C' }}>Content</h1>
    <div className="toolbar"><div style={{ display:'flex',gap:8,flex:'1' }}>
      <div style={{ position:'relative',maxWidth:320,width:'100%' }}><Search size={16} style={{ position:'absolute',left:10,top:12,color:'#718096' }}/><input style={{ width:'100%',border:'1px solid #ccd7e5',borderRadius:9,padding:'10px 10px 10px 34px' }} placeholder="Search content" value={search} onChange={e=>setSearch(e.target.value)}/></div>
      <select className="lang-select" value={type} onChange={e=>setType(e.target.value)}><option value="">All types</option>{['page','news','announcement','event','achievement','staff','gallery','document'].map(x=><option key={x}>{x}</option>)}</select>
    </div><button className="btn btn-primary" onClick={()=>navigate('/admin/content/new')}><Plus size={17}/>New content</button></div>
    {loading ? <div className="loading">Loading content…</div> : error ? <div className="alert alert-error">{error}</div> : <div className="table-wrap"><table><thead><tr><th>Title</th><th>Type</th><th>Status</th><th>Updated</th><th>Actions</th></tr></thead><tbody>
      {items.map(item=><tr key={item._id}><td><strong>{item.title?.en}</strong><div style={{ fontSize:12,color:'#718096' }}>{item.slug}</div></td><td>{item.type}</td><td><span className={`badge badge-${item.status}`}>{item.status}</span></td><td>{new Date(item.updatedAt).toLocaleDateString()}</td><td><div style={{ display:'flex',gap:6 }}>
        <button className="icon-btn" title="Edit" onClick={()=>navigate(`/admin/content/${item._id}`)}><Edit size={15}/></button>
        <button className="icon-btn" title={item.status==='published'?'Unpublish':'Publish'} onClick={()=>toggle(item)}><CheckCircle size={15}/></button>
        <button className="icon-btn" title="Delete" onClick={()=>remove(item)}><Trash2 size={15}/></button>
      </div></td></tr>)}
    </tbody></table>{!items.length && <div className="empty">No content matches the current filters.</div>}</div>}
  </>;
}

export function ContentEditorPage() {
  const { id } = useParams(); const navigate=useNavigate();
  const [media,setMedia]=useState([]); const [saved,setSaved]=useState(false); const [error,setError]=useState('');
  const [preview,setPreview]=useState(false);
  const [form,setForm]=useState({ type:'page',slug:'',title:{en:'',ta:'',si:''},body:{en:'',ta:'',si:''},mediaIds:[],eventStartAt:'',staffRole:{en:'',ta:'',si:''},videoUrl:'' });
  useEffect(()=>{ api.get('/admin/media').then(({data})=>setMedia(data.data)).catch(()=>setError('Unable to load media library')); if(id) api.get('/admin/content').then(({data})=>{ const item=data.data.find(x=>x._id===id); if(item) setForm({...item,eventStartAt:item.eventStartAt?new Date(item.eventStartAt).toISOString().slice(0,16):'',mediaIds:item.mediaIds?.map(m=>m._id||m)||[]}); }).catch(()=>setError('Unable to load content')); },[id]);
  const updateLocalized=(field,lang,value)=>{
    const next={...form,[field]:{...form[field],[lang]:value}};
    if(field==='title' && lang==='en' && !id && !form.slug){
      next.slug=value.toLowerCase().trim().replace(/[^a-z0-9]+/g,'-').replace(/^-|-$/g,'');
    }
    setForm(next);
  };
  const save=async(status) => {
    setError('');setSaved(false);
    try {
      const payload={...form,status};
      if(id) await api.put(`/admin/content/${id}`,payload); else await api.post('/admin/content',payload);
      if(status==='published' && id) await api.patch(`/admin/content/${id}/status`,{status:'published'}); if(status==='draft' && id) await api.patch(`/admin/content/${id}/status`,{status:'draft'}); 
      setSaved(true); setTimeout(()=>navigate('/admin/content'),700);
    } catch(err){ setError(err.response?.data?.message || 'Unable to save content'); }
  };
  return <>
    <div style={{ display:'flex',justifyContent:'space-between',alignItems:'center',marginBottom:16 }}><h1 style={{ margin:0,color:'#173B6C' }}>{id?'Edit content':'New content'}</h1><button className="btn btn-outline" onClick={()=>navigate('/admin/content')}>Back</button></div>
    {saved&&<div className="alert alert-success">Content saved successfully.</div>}{error&&<div className="alert alert-error">{error}</div>}
    <div className="card"><div className="card-body">
      <div className="form-grid">
        <div className="field"><label>Content type</label><select value={form.type} onChange={e=>setForm({...form,type:e.target.value})}>{['page','news','announcement','event','achievement','staff','gallery','document'].map(x=><option key={x}>{x}</option>)}</select></div>
        <div className="field"><label>URL slug</label><input value={form.slug} onChange={e=>setForm({...form,slug:e.target.value})}/></div>
      </div>
      {['en','ta','si'].map(lang=><div className="field" key={lang}><label>Title ({lang==='en'?'English':lang==='ta'?'Tamil':'Sinhala'}{lang==='en'?' — required':''})</label><input value={form.title?.[lang]||''} onChange={e=>updateLocalized('title',lang,e.target.value)}/></div>)}
      {['en','ta','si'].map(lang=><div className="field" key={lang}><label>Body ({lang==='en'?'English':lang==='ta'?'Tamil':'Sinhala'})</label><textarea value={form.body?.[lang]||''} onChange={e=>updateLocalized('body',lang,e.target.value)}/></div>)}
      <div className="form-grid">
        <div className="field"><label>Event date</label><input type="datetime-local" value={form.eventStartAt||''} onChange={e=>setForm({...form,eventStartAt:e.target.value})}/></div>
        <div className="field"><label>Video URL</label><input value={form.videoUrl||''} onChange={e=>setForm({...form,videoUrl:e.target.value})}/></div>
      </div>
      {['en','ta','si'].map(lang=><div className="field" key={`staff-${lang}`}><label>Staff role ({lang}{lang==='en'?' — optional':''})</label><input value={form.staffRole?.[lang]||''} onChange={e=>updateLocalized('staffRole',lang,e.target.value)}/></div>)}
      <div className="field"><label>Attach media</label><select multiple value={form.mediaIds} onChange={e=>setForm({...form,mediaIds:[...e.target.selectedOptions].map(o=>o.value)})}>{media.map(m=><option key={m._id} value={m._id}>{m.storageId}</option>)}</select></div>
      <div style={{ display:'flex',gap:8,flexWrap:'wrap' }}><button type="button" className="btn btn-outline" onClick={()=>setPreview(true)}>Preview</button><button type="button" className="btn btn-outline" onClick={()=>save('draft')}>Save draft</button><button type="button" className="btn btn-primary" onClick={()=>save('published')}>Publish</button></div>
    </div></div>
    {preview&&<div role="dialog" aria-modal="true" onClick={()=>setPreview(false)} style={{position:'fixed',inset:0,zIndex:100,background:'rgba(7,20,38,.86)',display:'grid',placeItems:'center',padding:24}}>
      <div onClick={(event)=>event.stopPropagation()} className="card" style={{maxWidth:760,width:'100%',maxHeight:'80vh',overflow:'auto'}}><div className="card-body">
        <div className="eyebrow" style={{color:'#9a7415'}}>{form.type}</div><h1 style={{color:'#173B6C'}}>{form.title.en||'Untitled content'}</h1>
        <div className="content-body" dangerouslySetInnerHTML={{__html:form.body.en||'<p>No English body entered.</p>'}}/>
        <button type="button" className="btn btn-outline" onClick={()=>setPreview(false)}>Close preview</button>
      </div></div>
    </div>}
  </>;
}
