import { useId } from 'react';
import { MapPin, ExternalLink } from 'lucide-react';

export function coordinates(plot) {
  if (!plot || plot.lat == null || plot.lng == null || String(plot.lat).trim() === '' || String(plot.lng).trim() === '') return null;
  const lat = Number(plot.lat), lng = Number(plot.lng);
  return Number.isFinite(lat) && Number.isFinite(lng) && Math.abs(lat) <= 90 && Math.abs(lng) <= 180 ? {lat, lng} : null;
}
export function mapLayout(plots) {
  const points = plots.flatMap(plot => { const c = coordinates(plot); return c ? [{plot, ...c}] : []; });
  if (!points.length) return { points: [], bounds: null };
  const minLat = Math.min(...points.map(p => p.lat)), maxLat = Math.max(...points.map(p => p.lat));
  const minLng = Math.min(...points.map(p => p.lng)), maxLng = Math.max(...points.map(p => p.lng));
  const centerLat = (minLat + maxLat)/2, centerLng = (minLng + maxLng)/2;
  const cosine = Math.max(.01, Math.cos(centerLat * Math.PI / 180));
  const span = Math.max((maxLng-minLng)*cosine/560, (maxLat-minLat)/224, .00001);
  return { bounds: {minLat,maxLat,minLng,maxLng}, points: points.map(p => ({...p, x:320+(p.lng-centerLng)*cosine/span, y:145-(p.lat-centerLat)/span})) };
}
export function PlotDetails({plot}) {
  const c=coordinates(plot);
  return <div className="br-plot-detail"><div><strong>Plot {plot.plotNo ?? plot.id}</strong><p>{[plot.village,plot.tahasil,plot.district].filter(Boolean).join(' · ') || 'Location not recorded'}</p></div><dl><dt>Khata</dt><dd>{plot.khata ?? '—'}</dd><dt>Owner</dt><dd>{plot.owner?.name ?? plot.ownerName ?? '—'}</dd><dt>Coordinates</dt><dd className="br-mono">{c ? `${c.lat.toFixed(5)}, ${c.lng.toFixed(5)}` : 'Not available'}</dd></dl>{c && <a className="br-link" href={`https://www.openstreetmap.org/?mlat=${c.lat}&mlon=${c.lng}#map=17/${c.lat}/${c.lng}`} target="_blank" rel="noopener noreferrer">Open location in OpenStreetMap <ExternalLink size={13}/></a>}</div>;
}
export default function ParcelMap({plots=[], selected, onSelect, loading=false, error='', risks=null}) {
  const id = useId();
  const {points,bounds}=mapLayout(plots);
  return <div className="br-map"><div className="br-map-canvas"><svg viewBox="0 0 640 290" role="group" aria-label="Registered parcel coordinate plot">
    <defs><pattern id={id} width="32" height="32" patternUnits="userSpaceOnUse"><path d="M32 0H0V32" fill="none" stroke="#36483f" strokeWidth=".7"/></pattern></defs>
    <rect width="640" height="290" fill="#222e29"/><rect width="640" height="290" fill={`url(#${id})`}/>
    <path d="M606 43V18M599 26l7-8 7 8" fill="none" stroke="#b4c4b9" strokeWidth="1.5"/><text x="606" y="13" textAnchor="middle" fill="#b4c4b9" fontSize="10">N</text>
    {points.map(({plot,x,y})=>{const risk=risks?.get(String(plot.id));const active=String(selected?.id)===String(plot.id);return <g key={plot.id} role="button" tabIndex={0} aria-label={`Select plot ${plot.plotNo ?? plot.id}`} aria-pressed={active} className="br-map-marker" onClick={()=>onSelect(plot)} onKeyDown={e=>{if(e.key==='Enter'||e.key===' '){e.preventDefault();onSelect(plot);}}}><title>{`Plot ${plot.plotNo ?? plot.id} · ${plot.village ?? ''}`}</title><circle cx={x} cy={y} r="13" fill="transparent"/><circle cx={x} cy={y} r={active?8:5} fill={risk==='HIGH'?'#e39a83':risk==='MEDIUM'?'#d2b77a':'#a8c6a8'} stroke={active?'#f1f2e8':'#16221b'} strokeWidth="2"/>{active && <text x={x>500?x-12:x+12} y={y-10} textAnchor={x>500?'end':'start'} fontSize="12" fill="#f0f1e8" paintOrder="stroke" stroke="#17221c" strokeWidth="3">{plot.plotNo ?? plot.id}</text>}</g>;})}
    {bounds && <text x="12" y="276" fontSize="10" fill="#9bafa1">{bounds.minLat.toFixed(3)}° to {bounds.maxLat.toFixed(3)}° lat · {bounds.minLng.toFixed(3)}° to {bounds.maxLng.toFixed(3)}° lng</text>}
    </svg>{(loading || error || !points.length) && <div className="br-map-empty"><MapPin size={25}/><strong>{loading?'Loading parcel locations…':error?'Parcel locations unavailable':plots.length?'No valid coordinates':'No registered parcels yet'}</strong><span>{error || (!loading && 'Locations appear when coordinate-bearing land records are available.')}</span></div>}
    </div><div className="br-map-footer"><span>{points.length} of {plots.length} plotted</span><span>Coordinate view · not surveyed boundaries</span></div></div>;
}
