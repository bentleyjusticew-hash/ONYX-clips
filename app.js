const $=id=>document.getElementById(id);let stream=null,recorder=null,chunks=[],buffer=[],bufferSeconds=30,lastSaved=null,recording=false;
function status(t){$('status').textContent=t}
function nav(page){document.querySelectorAll('.page').forEach(p=>p.classList.toggle('show',p.id===page));document.querySelectorAll('nav button').forEach(b=>b.classList.toggle('active',b.dataset.page===page));$('pageTitle').textContent=({studio:'Capture studio',library:'Clip library',discord:'Discord sharing',settings:'Settings',discordStudio:'Discord Studio'})[page]}
document.querySelectorAll('nav button').forEach(b=>b.onclick=()=>nav(b.dataset.page));
async function sources(){try{const list=await window.onyx.sources();$('sourceList').innerHTML='';list.forEach(s=>{const b=document.createElement('button');b.className='source-chip';b.textContent=s.name;b.onclick=()=>selectSource(s);$('sourceList').append(b)});status(list.length+' capture sources found. Choose one.')}catch(e){status('Could not load capture sources: '+e.message)}}
async function selectSource(s){try{if(stream)stream.getTracks().forEach(t=>t.stop());const constraints={audio:false,video:{mandatory:{chromeMediaSource:'desktop',chromeMediaSourceId:s.id,maxFrameRate:60}}};stream=await navigator.mediaDevices.getUserMedia(constraints);$('sourceName').textContent=s.name;const v=document.createElement('video');v.autoplay=true;v.muted=true;v.srcObject=stream;v.style.cssText='width:100%;height:100%;object-fit:contain';$('preview').innerHTML='';$('preview').append(v);startBuffer();status('Capturing '+s.name+'. F9 saves replay; F10 toggles recording.')}catch(e){status('Capture failed: '+e.message)}}
function startBuffer(){if(!stream)return;buffer=[];const mime=MediaRecorder.isTypeSupported('video/webm;codecs=vp9')?'video/webm;codecs=vp9':'video/webm';const r=new MediaRecorder(stream,{mimeType:mime});r.ondataavailable=e=>{if(e.data.size){buffer.push({blob:e.data,time:Date.now()});const cutoff=Date.now()-bufferSeconds*1000;while(buffer.length&&buffer[0].time<cutoff)buffer.shift()}};r.start(1000);window.replayRecorder=r}
async function saveReplay(){if(!stream||!window.replayRecorder){status('Choose a source first.');return}const parts=buffer.map(x=>x.blob);if(!parts.length){status('Replay buffer is warming up. Try again in a moment.');return}const blob=new Blob(parts,{type:'video/webm'});await saveBlob(blob);status('Replay saved to Videos / ONYX CLIPS.')}
async function saveBlob(blob){const ab=await blob.arrayBuffer();lastSaved=await window.onyx.saveClip({buffer:Array.from(new Uint8Array(ab)),filename:'ONYX-'+new Date().toISOString().replace(/[:.]/g,'-')+'.webm'});status('Saved: '+lastSaved)}
function toggleRecord(){if(!stream){status('Choose a capture source first.');return}if(!recording){chunks=[];recorder=new MediaRecorder(stream);recorder.ondataavailable=e=>e.data.size&&chunks.push(e.data);recorder.onstop=()=>saveBlob(new Blob(chunks,{type:'video/webm'}));recorder.start(1000);recording=true;$('recordBtn').textContent='■ Stop recording';status('Recording started. Press F10 to stop.')}else{recorder.stop();recording=false;$('recordBtn').textContent='● Start recording';status('Recording stopped; saving clip…')}}
$('clipBtn').onclick=saveReplay;$('recordBtn').onclick=toggleRecord;$('chooseBtn').onclick=sources;$('refreshBtn').onclick=sources;$('duration').oninput=e=>{bufferSeconds=+e.target.value;$('bufferTime').innerHTML=bufferSeconds+' <small>SEC</small>';$('durationText').textContent=bufferSeconds+' seconds';buffer=[]};$('openFolder').onclick=()=>window.onyx.openPath(lastSaved?lastSaved.substring(0,lastSaved.lastIndexOf('\\')):'');
$('testDiscord').onclick=()=>{$('discordStatus').textContent='Webhook saved for this session. Save a clip, then use the share action after selecting a clip.';};
window.onyx.onClipHotkey(saveReplay);window.onyx.onRecordHotkey(toggleRecord);sources();
const themeDefaults={accent:'#e83e50',background:'#171820',panel:'#20222d',font:'Inter,Segoe UI,sans-serif',bubble:'rounded',spacing:12,sidebar:230,glow:false};
const themePresets=[
{name:'Midnight',accent:'#8b5cf6',background:'#11111b',panel:'#1b1b2b'},
{name:'Blood Moon',accent:'#ef3340',background:'#170d12',panel:'#29131b'},
{name:'AMOLED',accent:'#ffffff',background:'#000000',panel:'#090909'},
{name:'Ocean',accent:'#38bdf8',background:'#0b1722',panel:'#10283a'},
{name:'Emerald',accent:'#34d399',background:'#0d1915',panel:'#142a21'},
{name:'Solar Flare',accent:'#ff9d35',background:'#1b120d',panel:'#302016'},
{name:'Violet Haze',accent:'#c084fc',background:'#171020',panel:'#281b35'},
{name:'Arctic',accent:'#7dd3fc',background:'#111b24',panel:'#1b2a36'},
{name:'Toxic',accent:'#a3e635',background:'#12180c',panel:'#202b12'},
{name:'Rose',accent:'#fb7185',background:'#1c1017',panel:'#321a27'},
{name:'Golden',accent:'#fbbf24',background:'#19160d',panel:'#302713'},
{name:'Slate',accent:'#94a3b8',background:'#15191f',panel:'#252c35'}
];
function applyTheme(t){
 const root=document.documentElement;
 root.style.setProperty('--dc-accent',t.accent);root.style.setProperty('--dc-bg',t.background);root.style.setProperty('--dc-panel',t.panel);root.style.setProperty('--dc-font',t.font);root.style.setProperty('--dc-gap',t.spacing+'px');root.style.setProperty('--dc-radius',t.bubble==='minimal'?'0px':t.bubble==='classic'?'3px':'9px');
 $('discordMock')?.classList.toggle('minimal',t.bubble==='minimal');$('discordMock')?.classList.toggle('classic',t.bubble==='classic');
 $('discordMock')?.style.setProperty('box-shadow',t.glow?'0 0 30px '+t.accent+'35':'none');
 document.body.style.setProperty('--theme-accent',t.accent);
}
function readTheme(){return {accent:$('themeAccent').value,background:$('themeBackground').value,panel:$('themePanel').value,font:$('themeFont').value,bubble:$('bubbleStyle').value,spacing:+$('chatSpacing').value,sidebar:+$('sidebarWidth').value,glow:$('glowToggle').checked}}
function loadTheme(t){
 $('themeAccent').value=t.accent;$('themeBackground').value=t.background;$('themePanel').value=t.panel;$('themeFont').value=t.font;$('bubbleStyle').value=t.bubble;$('chatSpacing').value=t.spacing;$('sidebarWidth').value=t.sidebar;$('glowToggle').checked=!!t.glow;applyTheme(t);
 document.querySelectorAll('.theme-preset').forEach(b=>b.classList.toggle('active',b.dataset.name===t.name));
}
function initDiscordStudio(){
 const saved=JSON.parse(localStorage.getItem('onyx-discord-theme')||'null')||themeDefaults;
 $('themePresets').innerHTML='';
 themePresets.forEach(t=>{const b=document.createElement('button');b.className='theme-preset';b.textContent=t.name;b.dataset.name=t.name;b.style.setProperty('--swatch',t.accent);b.onclick=()=>loadTheme({...themeDefaults,...t,name:t.name});$('themePresets').append(b)});
 loadTheme({...themeDefaults,...saved});
 ['themeAccent','themeBackground','themePanel','themeFont','bubbleStyle','chatSpacing','sidebarWidth','glowToggle'].forEach(id=>$(id).addEventListener('input',()=>{applyTheme(readTheme());document.querySelectorAll('.theme-preset').forEach(b=>b.classList.remove('active'))}));
 $('saveTheme').onclick=()=>{const t=readTheme();localStorage.setItem('onyx-discord-theme',JSON.stringify(t));$('themeStatus').textContent='Theme saved on this device.'};
 $('resetTheme').onclick=()=>{localStorage.removeItem('onyx-discord-theme');loadTheme(themeDefaults);$('themeStatus').textContent='Theme reset.'};
}
initDiscordStudio();
