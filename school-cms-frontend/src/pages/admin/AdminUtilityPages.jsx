import { useEffect, useState } from 'react';
import { Trash2, Upload } from 'lucide-react';
import api from '../../services/api';

export function MediaPage() {
  const [media,setMedia]=useState([]); const [loading,setLoading]=useState(true); const [message,setMessage]=useState('');
  const [error,setError]=useState('');
  const [file,setFile]=useState(null);
  const [altText,setAltText]=useState({en:'',ta:'',si:''});
  const load=async()=>{setLoading(true);setError('');try{const {data}=await api.get('/admin/media');setMedia(data.data);}catch(err){setError(err.response?.data?.message||'Unable to load media library');}finally{setLoading(false);}};
  useEffect(()=>{ load(); },[]);
  const upload=async(e)=>{
    e.preventDefault(); if(!file)return;
    setMessage('');setError('');
    const form=new FormData(); form.append('file',file); form.append('altText',JSON.stringify(altText));
    try { await api.post('/admin/media',form,{headers:{'Content-Type':'multipart/form-data'}}); setFile(null); setMessage('File uploaded successfully.'); load(); }
    catch(err){ setError(err.response?.data?.message || 'Upload failed'); }
  };
  const remove=async(item)=>{ if(!window.confirm('Delete this media file?'))return;try{await api.delete(`/admin/media/${item._id}`);load();}catch(err){setError(err.response?.data?.message||'Unable to delete media');}};
  return <>
    <h1 style={{margin:'0 0 20px',color:'#173B6C'}}>Media library</h1>
    {message&&<div className="alert alert-success">{message}</div>}{error&&<div className="alert alert-error">{error}</div>}
    <form className="card" style={{padding:18,marginBottom:18,display:'flex',gap:10,alignItems:'center'}} onSubmit={upload}>
      <input type="file" accept="image/jpeg,image/png,image/webp,application/pdf" onChange={e=>setFile(e.target.files[0])}/>
      <input aria-label="English alt text" placeholder="English alt text" value={altText.en} onChange={e=>setAltText({...altText,en:e.target.value})}/>
      <input aria-label="Tamil alt text" placeholder="Tamil alt text" value={altText.ta} onChange={e=>setAltText({...altText,ta:e.target.value})}/>
      <input aria-label="Sinhala alt text" placeholder="Sinhala alt text" value={altText.si} onChange={e=>setAltText({...altText,si:e.target.value})}/>
      <button className="btn btn-primary" type="submit"><Upload size={16}/>Upload</button>
    </form>
    {loading?<div className="loading">Loading media…</div>:<div className="grid-3">{media.map(item=><article className="card" key={item._id}>
      {item.mimeType.startsWith('image/')?<img src={item.url} alt={item.altText?.en||''} loading="lazy"/>:<div style={{height:190,display:'grid',placeItems:'center',background:'#eef3f8',fontWeight:800}}>PDF</div>}
      <div className="card-body"><h3 style={{fontSize:15}}>{item.storageId}</h3><p>{item.mimeType} · {Math.round(item.sizeBytes/1024)} KB</p><button className="icon-btn" onClick={()=>remove(item)} title="Delete media"><Trash2 size={15}/></button></div>
    </article>)}</div>}
    {!loading&&!media.length&&<div className="empty">No uploaded media yet.</div>}
  </>;
}

export function SettingsPage() {
  const [form,setForm]=useState({ schoolName:{en:'',ta:'',si:''},address:{en:'',ta:'',si:''},primaryColor:'#173B6C',secondaryColor:'#F3B61F',phone:'',email:'',mapUrl:'' });
  const [message,setMessage]=useState(''); const [error,setError]=useState('');
  const [media,setMedia]=useState([]);
  useEffect(()=>{Promise.all([api.get('/admin/settings'),api.get('/admin/media')]).then(([settings,mediaResult])=>{setForm({...settings.data.data,logoMediaId:settings.data.data.logoMediaId?._id||settings.data.data.logoMediaId||null});setMedia(mediaResult.data.data);}).catch(()=>setError('Unable to load settings'));},[]);
  const localized=(field,lang,value)=>setForm({...form,[field]:{...form[field],[lang]:value}});
  const save=async(e)=>{e.preventDefault();setError('');setMessage('');try{await api.put('/admin/settings',form);setMessage('Settings saved successfully.');}catch(err){setError(err.response?.data?.message||'Unable to save settings');}};
  return <>
    <h1 style={{margin:'0 0 20px',color:'#173B6C'}}>School settings</h1>
    {message&&<div className="alert alert-success">{message}</div>}{error&&<div className="alert alert-error">{error}</div>}
    <form className="card" onSubmit={save}><div className="card-body">
      {['en','ta','si'].map(lang=><div className="field" key={lang}><label>School name ({lang})</label><input value={form.schoolName?.[lang]||''} onChange={e=>localized('schoolName',lang,e.target.value)}/></div>)}
      {['en','ta','si'].map(lang=><div className="field" key={lang}><label>Address ({lang})</label><textarea value={form.address?.[lang]||''} onChange={e=>localized('address',lang,e.target.value)}/></div>)}
      <div className="field"><label>School logo</label><select value={form.logoMediaId||''} onChange={e=>setForm({...form,logoMediaId:e.target.value||null})}><option value="">No logo selected</option>{media.filter(item=>item.mimeType.startsWith('image/')).map(item=><option key={item._id} value={item._id}>{item.storageId}</option>)}</select></div>
      <div className="form-grid">
        <div className="field"><label>Primary colour</label><input type="color" value={form.primaryColor||'#173B6C'} onChange={e=>setForm({...form,primaryColor:e.target.value})}/></div>
        <div className="field"><label>Secondary colour</label><input type="color" value={form.secondaryColor||'#F3B61F'} onChange={e=>setForm({...form,secondaryColor:e.target.value})}/></div>
        <div className="field"><label>Phone</label><input value={form.phone||''} onChange={e=>setForm({...form,phone:e.target.value})}/></div>
        <div className="field"><label>Email</label><input type="email" value={form.email||''} onChange={e=>setForm({...form,email:e.target.value})}/></div>
      </div>
      <div className="field"><label>Approved map URL</label><input value={form.mapUrl||''} onChange={e=>setForm({...form,mapUrl:e.target.value})}/></div>
      <button className="btn btn-primary" type="submit">Save settings</button>
    </div></form>
  </>;
}

export function EnquiriesPage() {
  const [items,setItems]=useState([]); const [loading,setLoading]=useState(true); const [status,setStatus]=useState(''); const [search,setSearch]=useState('');
  const [error,setError]=useState('');
  const load=async()=>{setLoading(true);setError('');try{const {data}=await api.get('/admin/enquiries',{params:{status,search}});setItems(data.data);}catch(err){setError(err.response?.data?.message||'Unable to load enquiries');}finally{setLoading(false);}};
  useEffect(()=>{ load(); },[status,search]);
  const update=async(item,statusValue)=>{try{await api.patch(`/admin/enquiries/${item._id}/status`,{status:statusValue});load();}catch(err){setError(err.response?.data?.message||'Unable to update enquiry status');}};
  return <>
    <h1 style={{margin:'0 0 20px',color:'#173B6C'}}>Admission enquiries</h1>
    <div className="toolbar"><input style={{maxWidth:320,width:'100%',border:'1px solid #ccd7e5',borderRadius:9,padding:'10px'}} placeholder="Search enquiries" value={search} onChange={e=>setSearch(e.target.value)}/>
      <select className="lang-select" value={status} onChange={e=>setStatus(e.target.value)}><option value="">All statuses</option><option>new</option><option>reviewed</option><option>closed</option></select></div>
    {loading?<div className="loading">Loading enquiries…</div>:error?<div className="alert alert-error">{error}</div>:<div className="table-wrap"><table><thead><tr><th>Guardian</th><th>Contact</th><th>Grade</th><th>Message</th><th>Submitted</th><th>Status</th></tr></thead><tbody>
      {items.map(item=><tr key={item._id}><td>{item.guardianName}</td><td>{item.contact}</td><td>{item.grade}</td><td>{item.message}</td><td>{new Date(item.createdAt).toLocaleDateString()}</td><td><select className="lang-select" value={item.status} onChange={e=>update(item,e.target.value)}><option>new</option><option>reviewed</option><option>closed</option></select></td></tr>)}
    </tbody></table>{!items.length&&<div className="empty">No enquiries match the current filters.</div>}</div>}
  </>;
}
