'use strict';
// Optional, explicit opt-in to Google's browser SDK. No key is bundled, logged or persisted.
class GeoGoogle{
constructor(el,click,onError){this.el=el;this.click=click;this.onError=onError;this.map=null;this.failed=false;this.loading=false}
async connect(key,site,language){
if(this.failed)throw Error('reloadGoogle');if(!key.trim())throw Error('key');if(this.loading)throw Error('loading');this.loading=true;
try{if(!window.google?.maps?.Map)await new Promise((ok,no)=>{let done=false,timer;let settle=(e)=>{if(done)return;done=true;clearTimeout(timer);if(e)no(Error(e));else ok()};
window.gm_authFailure=()=>{this.failed=true;this.onError('googleAuth');settle('googleAuth')};
window.rcsGeoBoot=()=>settle();let tag=document.createElement('script');tag.async=true;tag.referrerPolicy='strict-origin-when-cross-origin';let url=new URL('https://maps.googleapis.com/maps/api/js');url.search=new URLSearchParams({key:key.trim(),loading:'async',callback:'rcsGeoBoot',language,v:'weekly'}).toString();tag.src=url.href;tag.onerror=()=>{this.failed=true;settle('googleNetwork')};timer=setTimeout(()=>{this.failed=true;settle('googleNetwork')},18000);document.head.append(tag)});
if(this.failed||!window.google?.maps?.Map)throw Error('googleAuth');let m=google.maps;this.map=new m.Map(this.el,{center:{lat:site.lat,lng:site.lng},zoom:16,mapTypeId:'hybrid',streetViewControl:false,mapTypeControl:false,fullscreenControl:false,clickableIcons:false,gestureHandling:'greedy',keyboardShortcuts:true});
this.box=new m.Rectangle({map:this.map,clickable:false,strokeColor:'#fff0a4',strokeWeight:2,fillOpacity:.025});this.path=new m.Polyline({map:this.map,strokeColor:'#61ffc9',strokeWeight:5,clickable:false});
this.pins=['#6befb2','#ffbe6c','#f7ffff'].map((fill,i)=>new m.Circle({map:null,strokeColor:'#123a42',fillColor:fill,fillOpacity:1,strokeWeight:2,radius:i===2?3.6:4.8,clickable:false}));
if(m.OverlayView){this.projector=new m.OverlayView();this.projector.onAdd=()=>{};this.projector.draw=()=>{};this.projector.onRemove=()=>{};this.projector.setMap(this.map)}
this.map.addListener('click',e=>{if(e.latLng)this.click(e.latLng.lat(),e.latLng.lng())});this.region(site,true)
}finally{this.loading=false}}
region(site,fit){if(!this.map||this.failed)return;this.box.setBounds(site.box);if(fit)this.map.fitBounds(site.box,30)}
marks(site,path,start,goal){if(!this.map||this.failed)return;this.path.setPath(path?path.pts.map(p=>site.ll(p)):[]);for(let [i,p] of [start?.p,goal?.p,null].entries())this.pin(i,site,p)}
pin(i,site,p){if(!this.map||this.failed)return;let c=this.pins[i];if(!p){c.setMap(null);return}c.setCenter(site.ll(p));if(!c.getMap())c.setMap(this.map)}
screenPoint(x,y){const p=this.projector?.getProjection();return p?.fromContainerPixelToLatLng(new google.maps.Point(x,y))||null}
center(){let p=this.map?.getCenter();return p?{lat:p.lat(),lng:p.lng()}:null}
}
