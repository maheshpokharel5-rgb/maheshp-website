'use strict';
(function(){
 const BASE='https://maheshp-admin-api.maheshpokharel5.workers.dev';
 const root=document.querySelector('#activity-list'),projects=document.querySelector('#projects-list'),acts=document.querySelector('#acts-list');let all=[],active='All';
 function el(tag,cls,text){const e=document.createElement(tag);if(cls)e.className=cls;if(text)e.textContent=text;return e;}
 function safeAsset(p){return typeof p==='string'&&/^(media|uploads)\/[a-zA-Z0-9][a-zA-Z0-9._-]*\.(jpg|jpeg|png|webp|gif|pdf)$/i.test(p)?p:null;}
 const assetUrl=p=>p.startsWith('uploads/')?BASE+'/'+p:p;
 function safeDocumentLink(v){if(typeof v!=='string'||v.length>2000)return null;v=v.trim();if(/^\/?media\/[a-zA-Z0-9][a-zA-Z0-9._-]*\.(pdf|jpg|jpeg|png|webp|gif|doc|docx|xls|xlsx)$/i.test(v))return v.replace(/^\//,'');try{const u=new URL(v);if(u.protocol==='https:'&&!u.username&&!u.password)return u.href;}catch{}return null;}
 const imageAsset=p=>safeAsset(p)&&!/\.pdf$/i.test(p);
 function renderList(target,selected,empty){target.replaceChildren();if(!selected.length){target.append(el('div','activity-empty',empty));return;}
 for(const item of selected){const card=el('article','activity-card');const files=Array.isArray(item.files)?item.files.filter(f=>f&&safeAsset(f.path)):[];const images=files.filter(f=>imageAsset(f.path));const image=images[0];if(image){const cover=el('a');cover.href=assetUrl(image.path);cover.target='_blank';cover.rel='noopener noreferrer';const img=el('img','activity-cover');img.src=assetUrl(image.path);img.alt=item.title||'Activity photo';img.loading='lazy';cover.append(img);card.append(cover);}
 const body=el('div','activity-body');body.append(el('div','activity-meta',[item.category,item.date,item.organization,item.location].filter(Boolean).join(' • ')),el('h3','',item.title||'Activity'));if(item.description)body.append(el('p','',item.description));
 if(images.length>1){const thumbs=el('div','activity-thumbs');images.slice(1).forEach((file,i)=>{const a=el('a');a.href=assetUrl(file.path);a.target='_blank';a.rel='noopener noreferrer';const img=el('img');img.src=assetUrl(file.path);img.alt=(item.title||'Activity photo')+' – photo '+(i+2);img.loading='lazy';a.append(img);thumbs.append(a);});body.append(thumbs);}
 const official=safeDocumentLink(item.documentUrl);if(files.length||official){const links=el('div','activity-links');if(official){const a=el('a','',item.category==='Act & Regulation'?'Open linked document':'Open linked file');a.href=official;a.target='_blank';a.rel='noopener noreferrer';links.append(a);}files.forEach((file,i)=>{const a=el('a','',/\.pdf$/i.test(file.path)?(item.category==='Appreciation Letter'?'View letter (PDF)':item.category==='Act & Regulation'?'View document (PDF)':'View PDF '+(i+1)):'Photo '+(i+1));a.href=assetUrl(file.path);a.target='_blank';a.rel='noopener noreferrer';links.append(a);});body.append(links);}card.append(body);target.append(card);}
 }
 const isProject=x=>x.category==='Project & Research',isAct=x=>x.category==='Act & Regulation';
 function render(){renderList(root,all.filter(x=>!isProject(x)&&!isAct(x)&&(active==='All'||x.category===active)),'No published activities in this category yet.');renderList(projects,all.filter(isProject),'No published projects yet.');renderList(acts,all.filter(isAct),'No legal documents published yet.');}
 document.querySelectorAll('[data-category]').forEach(b=>b.addEventListener('click',()=>{active=b.dataset.category;document.querySelectorAll('[data-category]').forEach(x=>x.setAttribute('aria-pressed',String(x===b)));render();}));
 function displaySections(data){
 const s=data.sectionCopy||{};
 for(const key of ['about','projects','activities','acts']){
  const entry=s[key];if(!entry||typeof entry!=='object')continue;
  const title=document.getElementById(key+'-heading');if(title&&typeof entry.title==='string'&&entry.title.trim()&&entry.title.length<=100)title.textContent=entry.title;
  const description=entry.description;if(typeof description!=='string'||!description.trim()||description.length>(key==='about'?5000:600))continue;
  if(key==='about'){const body=document.getElementById('about-copy');if(body){body.replaceChildren(...description.split(/\n\s*\n/).filter(p=>p.trim()).map(p=>el('p','',p.trim())));}}
  else {const intro=document.getElementById(key+'-intro');if(intro)intro.textContent=description;}
 }
 }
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
 function show(i){index=(i+slides.length)%slides.length;img.src=assetUrl(slides[index].path);img.alt=slides[index].caption||'Professional activity photograph';cap.textContent=slides[index].caption||'Professional activity';dots.querySelectorAll('button').forEach((b,j)=>b.setAttribute('aria-current',String(j===index)));}
 function schedule(){clearInterval(timer);timer=null;if(playing&&slides.length>1&&!document.hidden)timer=setInterval(()=>show(index+1),interval);pause.textContent=playing?'Ⅱ':'▶';pause.setAttribute('aria-label',playing?'Pause slideshow':'Play slideshow');}
 slides.forEach((s,i)=>{const b=el('button');b.type='button';b.setAttribute('aria-label','Photo '+(i+1)+': '+(s.caption||'Professional activity'));b.addEventListener('click',()=>{show(i);schedule();});dots.append(b);});
 prev.onclick=()=>{show(index-1);schedule();};next.onclick=()=>{show(index+1);schedule();};pause.onclick=()=>{playing=!playing;schedule();};document.addEventListener('visibilitychange',schedule);[prev,next,pause].forEach(b=>b.hidden=slides.length<2);dots.hidden=slides.length<2;show(0);schedule();
 }
 function safeHttps(s,hosts){try{const u=new URL(s);return u.protocol==='https:'&&hosts.some(h=>u.hostname===h||u.hostname.endsWith('.'+h))?u.href:null;}catch{return null;}}
 function social(data){const box=document.querySelector('#social-links'),c=data.social||{};const links=[['Facebook','f',safeHttps(c.facebook,['facebook.com','fb.com'])],['WhatsApp','WA',/^\+?[0-9]{8,15}$/.test(String(c.whatsapp||''))?'https://wa.me/'+String(c.whatsapp).replace(/^\+/,''):null],['Email','@',/^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(String(c.email||''))?'mailto:'+c.email:null],['LinkedIn','in',safeHttps(c.linkedin,['linkedin.com'])],['GitHub','GH','https://github.com/maheshpokharel5-rgb']];box.replaceChildren();for(const [label,icon,href] of links){if(!href)continue;const a=el('a');a.href=href;if(!href.startsWith('mailto:')){a.target='_blank';a.rel='noopener noreferrer';}const mark=el('span','social-icon',icon);mark.setAttribute('aria-hidden','true');a.append(mark,document.createTextNode(label));box.append(a);}}
 fetch(BASE+'/content',{cache:'no-store'}).then(r=>{if(!r.ok)throw Error();return r.json();}).catch(()=>fetch('content.json',{cache:'no-cache'}).then(r=>{if(!r.ok)throw Error();return r.json();})).then(data=>{all=(Array.isArray(data.items)?data.items:[]).filter(i=>i&&typeof i.title==='string').sort((a,b)=>String(b.date||b.created||'').localeCompare(String(a.date||a.created||'')));displaySections(data);carousel(data);social(data);render();}).catch(()=>{root.replaceChildren(el('div','activity-empty','Activities could not be loaded. Please try again later.'));projects.replaceChildren(el('div','activity-empty','Projects could not be loaded. Please try again later.'));acts.replaceChildren(el('div','activity-empty','Documents could not be loaded. Please try again later.'));});
})();



