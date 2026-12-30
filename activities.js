'use strict';
(function(){
 const BASE='https://maheshp-admin-api.maheshpokharel5.workers.dev';
 const root=document.querySelector('#activity-list'),projects=document.querySelector('#projects-list'),acts=document.querySelector('#acts-list');let all=[],active='All',siteData=null,language=document.documentElement.lang==='ne'?'ne':'en',refreshCarouselLanguage=()=>{};
 const COPY=window.SITE_LANGUAGE;
 function mergeLegalDefaults(source){if(source.legalResourcesInitialized===true)return source;const existing=Array.isArray(source.items)?source.items:[];const seeds=window.SITE_LANGUAGE.legalDefaults||[];const ids=new Set(existing.map(x=>x.id)),urls=new Set(existing.map(x=>x.documentUrl).filter(Boolean));return {...source,items:[...existing,...seeds.filter(x=>!ids.has(x.id)&&!urls.has(x.documentUrl))],legalResourcesInitialized:true};}
 const tr=s=>language==='ne'?(COPY.ui[s]||s):s;
 const caption=s=>language==='ne'?(s.captionNe||COPY.captions[s.path]||tr(s.caption)||tr('Professional activity')):(s.caption||'Professional activity');
 const localized=item=>{if(language!=='ne')return item;const out={...item},preset=COPY.itemDefaults?.[item.id];for(const k of ['title','description','organization','location']){if(typeof item.ne?.[k]==='string'&&item.ne[k].trim())out[k]=item.ne[k];else if(preset&&((k==='title'&&item.title===preset.sourceTitle)||(k==='description'&&item.description===preset.sourceDescription)))out[k]=preset[k];}return out;};
 function el(tag,cls,text){const e=document.createElement(tag);if(cls)e.className=cls;if(text)e.textContent=text;return e;}
 function safeAsset(p){return typeof p==='string'&&/^(media|uploads)\/[a-zA-Z0-9][a-zA-Z0-9._-]*\.(jpg|jpeg|png|webp|gif|pdf)$/i.test(p)?p:null;}
 const assetUrl=p=>p.startsWith('uploads/')?BASE+'/'+p:p;
 function safeDocumentLink(v){if(typeof v!=='string'||v.length>2000)return null;v=v.trim();if(/^\/?media\/[a-zA-Z0-9][a-zA-Z0-9._-]*\.(pdf|jpg|jpeg|png|webp|gif|doc|docx|xls|xlsx)$/i.test(v))return v.replace(/^\//,'');try{const u=new URL(v);if(u.protocol==='https:'&&!u.username&&!u.password)return u.href;}catch{}return null;}
 const imageAsset=p=>safeAsset(p)&&!/\.pdf$/i.test(p);
 function renderList(target,selected,empty){target.replaceChildren();if(!selected.length){target.append(el('div','activity-empty',tr(empty)));return;}
 for(const original of selected){const item=localized(original);const card=el('article','activity-card');const files=Array.isArray(item.files)?item.files.filter(f=>f&&safeAsset(f.path)):[];const images=files.filter(f=>imageAsset(f.path));const image=images[0];if(image){const cover=el('a');cover.href=assetUrl(image.path);cover.target='_blank';cover.rel='noopener noreferrer';const img=el('img','activity-cover');img.src=assetUrl(image.path);img.alt=item.title||tr('Activity photo');img.loading='lazy';cover.append(img);card.append(cover);}
 const body=el('div','activity-body');body.append(el('div','activity-meta',[tr(item.category),item.date,item.organization,item.location].filter(Boolean).join(' • ')),el('h3','',item.title||tr('Activity')));if(item.description)body.append(el('p','',item.description));
 if(images.length>1){const thumbs=el('div','activity-thumbs');images.slice(1).forEach((file,i)=>{const a=el('a');a.href=assetUrl(file.path);a.target='_blank';a.rel='noopener noreferrer';const img=el('img');img.src=assetUrl(file.path);img.alt=(item.title||'Activity photo')+' – '+tr('Photo')+' '+(i+2);img.loading='lazy';a.append(img);thumbs.append(a);});body.append(thumbs);}
 const official=safeDocumentLink(item.documentUrl);if(files.length||official){const links=el('div','activity-links');if(official){const a=el('a','',tr(item.category==='Act & Regulation'?'Open linked document':'Open linked file'));a.href=official;a.target='_blank';a.rel='noopener noreferrer';links.append(a);}files.forEach((file,i)=>{const a=el('a','',/\.pdf$/i.test(file.path)?(item.category==='Appreciation Letter'?tr('View letter (PDF)'):item.category==='Act & Regulation'?tr('View document (PDF)'):tr('View PDF')+' '+(i+1)):tr('Photo')+' '+(i+1));a.href=assetUrl(file.path);a.target='_blank';a.rel='noopener noreferrer';links.append(a);});body.append(links);}card.append(body);target.append(card);}
 }
 const isProject=x=>x.category==='Project & Research',isAct=x=>x.category==='Act & Regulation';
 function render(){renderList(root,all.filter(x=>!isProject(x)&&!isAct(x)&&(active==='All'||x.category===active)),'No published activities in this category yet.');renderList(projects,all.filter(isProject),'No published projects yet.');renderList(acts,all.filter(isAct),'No legal documents published yet.');}
 document.querySelectorAll('[data-category]').forEach(b=>b.addEventListener('click',()=>{active=b.dataset.category;document.querySelectorAll('[data-category]').forEach(x=>x.setAttribute('aria-pressed',String(x===b)));render();}));
 function displaySections(data){
 const s=language==='ne'?(data.sectionCopyNe||{}):(data.sectionCopy||{}),defaults=COPY[language];
 for(const key of Object.keys(defaults)){
  const entry=s[key]||{},d=defaults[key],title=document.getElementById(key+'-heading');if(title)title.textContent=typeof entry.title==='string'&&entry.title.trim()&&entry.title.length<=100?entry.title:d.title;
  const description=typeof entry.description==='string'&&entry.description.trim()&&entry.description.length<=(key==='about'?5000:600)?entry.description:d.description;
  if(key==='about'){const body=document.getElementById('about-copy');if(body)body.replaceChildren(...description.split(/\n\s*\n/).filter(p=>p.trim()).map(p=>el('p','',p.trim())));}
  else if(key==='aboutRoles'||key==='taxLocal'){const list=document.getElementById(key+'-list');if(list)list.replaceChildren(...description.split(/\r?\n/).map(role=>role.trim()).filter(Boolean).map(role=>el('li','',role)));}
  else {const intro=document.getElementById(key+'-intro');if(intro)intro.textContent=description;}
 }
 }
 function applyLanguage(){
 document.documentElement.lang=language;
 document.querySelectorAll('[data-i18n]').forEach(n=>{n.textContent=tr(n.dataset.i18n);});
 document.querySelectorAll('[data-language]').forEach(b=>{if(b.dataset.language===language)b.setAttribute('aria-current','page');else b.removeAttribute('aria-current');});
 document.querySelectorAll('[data-category]').forEach(b=>{b.setAttribute('aria-label',tr(b.dataset.category));});
 displaySections(siteData||{});
 if(siteData){social(siteData);render();refreshCarouselLanguage();}
 }
 document.querySelectorAll('[data-language]').forEach(b=>b.addEventListener('click',()=>{if(location.hash)b.hash=location.hash;}));
 function carousel(data){
 const settings=data.heroSettings||{},hero=document.querySelector('.hero');
 const bounded=(v,min,max,fallback)=>Number.isFinite(Number(v))&&v!==''?Math.max(min,Math.min(max,Number(v))):fallback;
 const interval=bounded(settings.intervalSeconds,1,30,2)*1000;
 hero.style.setProperty('--hero-photo-width',bounded(settings.widthPercent,55,100,78)+'%');
 hero.style.setProperty('--hero-height',bounded(settings.heightPx,380,950,640)+'px');
 hero.style.setProperty('--hero-fit',settings.fit==='contain'?'contain':'cover');
 const img=document.querySelector('#hero-photo'),cap=document.querySelector('#hero-caption'),dots=document.querySelector('#slide-dots'),pause=document.querySelector('#slide-pause'),prev=document.querySelector('#prev-slide'),next=document.querySelector('#next-slide');
 let slides=(Array.isArray(data.heroPhotos)?data.heroPhotos:[]).filter(x=>x&&imageAsset(x.path));
 if(imageAsset(data.profilePhoto)&&!slides.some(x=>x.path===data.profilePhoto))slides.push({path:data.profilePhoto,caption:'Mahesh Pokhrel'});
 if(!slides.length)slides=[{path:img.getAttribute('src'),caption:cap.textContent}];slides.forEach(s=>{const preload=new Image();preload.src=assetUrl(s.path);});let index=0,timer=null,playing=!matchMedia('(prefers-reduced-motion: reduce)').matches;
 function show(i){index=(i+slides.length)%slides.length;img.src=assetUrl(slides[index].path);img.alt=caption(slides[index]);cap.textContent=caption(slides[index]);dots.querySelectorAll('button').forEach((b,j)=>b.setAttribute('aria-current',String(j===index)));}
 function schedule(){clearInterval(timer);timer=null;if(playing&&slides.length>1&&!document.hidden)timer=setInterval(()=>show(index+1),interval);pause.textContent=playing?'Ⅱ':'▶';pause.setAttribute('aria-label',tr(playing?'Pause slideshow':'Play slideshow'));}
 slides.forEach((s,i)=>{const b=el('button');b.type='button';b.setAttribute('aria-label',tr('Photo')+' '+(i+1)+': '+caption(s));b.addEventListener('click',()=>{show(i);schedule();});dots.append(b);});
 refreshCarouselLanguage=()=>{show(index);dots.querySelectorAll('button').forEach((b,i)=>b.setAttribute('aria-label',tr('Photo')+' '+(i+1)+': '+caption(slides[i])));prev.setAttribute('aria-label',tr('Previous photo'));next.setAttribute('aria-label',tr('Next photo'));pause.setAttribute('aria-label',tr(playing?'Pause slideshow':'Play slideshow'));};prev.onclick=()=>{show(index-1);schedule();};next.onclick=()=>{show(index+1);schedule();};pause.onclick=()=>{playing=!playing;schedule();};document.addEventListener('visibilitychange',schedule);[prev,next,pause].forEach(b=>b.hidden=slides.length<2);dots.hidden=slides.length<2;show(0);schedule();
 }
 function safeHttps(s,hosts){try{const u=new URL(s);return u.protocol==='https:'&&hosts.some(h=>u.hostname===h||u.hostname.endsWith('.'+h))?u.href:null;}catch{return null;}}
 function social(data){const box=document.querySelector('#social-links'),c=data.social||{};const links=[['Facebook','f',safeHttps(c.facebook,['facebook.com','fb.com'])],['WhatsApp','WA',/^\+?[0-9]{8,15}$/.test(String(c.whatsapp||''))?'https://wa.me/'+String(c.whatsapp).replace(/^\+/,''):null],['Email','@',/^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(String(c.email||''))?'mailto:'+c.email:null],['LinkedIn','in',safeHttps(c.linkedin,['linkedin.com'])],['GitHub','GH','https://github.com/maheshpokharel5-rgb']];const taxLink=document.getElementById('taxContact-heading');if(taxLink){const wa=links.find(entry=>entry[0]==='WhatsApp')?.[2];taxLink.href=wa||'#contact';if(wa){taxLink.target='_blank';taxLink.rel='noopener noreferrer';}else{taxLink.removeAttribute('target');taxLink.removeAttribute('rel');}}box.replaceChildren();for(const [label,icon,href] of links){if(!href)continue;const a=el('a');a.href=href;if(!href.startsWith('mailto:')){a.target='_blank';a.rel='noopener noreferrer';}const mark=el('span','social-icon',icon);mark.setAttribute('aria-hidden','true');a.append(mark,document.createTextNode(tr(label)));box.append(a);}}
 applyLanguage();
 fetch(BASE+'/content',{cache:'no-store'}).then(r=>{if(!r.ok)throw Error();return r.json();}).catch(()=>fetch('content.json',{cache:'no-cache'}).then(r=>{if(!r.ok)throw Error();return r.json();})).then(data=>{data=mergeLegalDefaults(data);siteData=data;all=(Array.isArray(data.items)?data.items:[]).filter(i=>i&&typeof i.title==='string').sort((a,b)=>String(b.date||b.created||'').localeCompare(String(a.date||a.created||'')));carousel(data);applyLanguage();}).catch(()=>{root.replaceChildren(el('div','activity-empty',tr('Activities could not be loaded. Please try again later.')));projects.replaceChildren(el('div','activity-empty',tr('Projects could not be loaded. Please try again later.')));acts.replaceChildren(el('div','activity-empty',tr('Documents could not be loaded. Please try again later.')));});
})();



