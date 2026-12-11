(() => {
'use strict';
const $=id=>document.getElementById(id);
const urlInput=$('aiWorkerUrl'),saveBtn=$('saveAiWorker'),runBtn=$('runAiCartoon'),status=$('aiConnectionStatus'),progress=$('aiProgress'),bar=$('aiProgressBar'),progressText=$('aiProgressText'),result=$('aiResult'),resultImage=$('aiResultImage');
if(!urlInput||!runBtn)return;
let workerUrl=(localStorage.getItem('neuroVectorWorkerUrl')||'').replace(/\/$/,'');
urlInput.value=workerUrl;
let resultUrl='',resultBlobUrl='';
function setStatus(text,ok=false){status.textContent=text;status.className=ok?'ai-connected':'';}
function endpoint(path){return workerUrl+path;}
function setProgress(percent,text){progress.hidden=false;bar.style.width=percent+'%';progressText.textContent=text;}
async function api(path,options={}){const res=await fetch(endpoint(path),options);const data=await res.json().catch(()=>({}));if(!res.ok)throw new Error(data.error||'AI server error ('+res.status+')');return data;}
async function checkWorker(){if(!workerUrl){runBtn.disabled=true;setStatus('Worker belum dikonfigurasi. Ikuti panduan aktivasi di README repository.');return;}try{const r=await api('/api/health');if(!r.configured)throw new Error('Worker aktif, tetapi REPLICATE_API_TOKEN belum dipasang.');runBtn.disabled=false;setStatus('AI Worker terhubung · Replicate siap digunakan.',true);}catch(e){runBtn.disabled=true;setStatus(e.message);}}
saveBtn.addEventListener('click',()=>{const value=urlInput.value.trim().replace(/\/$/,'');if(!/^https:\/\/[a-z0-9.-]+\.workers\.dev$/i.test(value)&&!/^https:\/\//i.test(value)){setStatus('Masukkan URL HTTPS Cloudflare Worker yang valid.');return;}workerUrl=value;localStorage.setItem('neuroVectorWorkerUrl',workerUrl);checkWorker();});
urlInput.addEventListener('change',()=>{runBtn.disabled=true;});
async function waitFor(id,label,startPct,endPct){for(let i=0;i<180;i++){await new Promise(r=>setTimeout(r,2500));const p=await api('/api/predictions/'+encodeURIComponent(id));const pct=Math.min(endPct,startPct+Math.round((i/180)*(endPct-startPct)));setProgress(pct,label+' · '+p.status);if(p.status==='succeeded'){if(!p.output)throw new Error('AI selesai tetapi URL hasil tidak ditemukan.');return p.output;}if(p.status==='failed'||p.status==='canceled')throw new Error(p.error||p.logs||'Proses AI gagal.');}throw new Error('Proses AI terlalu lama. Silakan coba lagi.');}
runBtn.addEventListener('click',async()=>{
 const file=$('imageInput').files[0];if(!file){alert('Upload foto terlebih dahulu pada bagian Gambar sumber.');return;}if(!workerUrl){alert('Masukkan dan simpan URL Cloudflare Worker terlebih dahulu.');return;}
 runBtn.disabled=true;result.hidden=true;setProgress(3,'Mengirim foto ke AI Cartoonizer…');
 try{
  const form=new FormData();form.append('image',file);form.append('style',$('aiStyle').value);form.append('preserve',$('aiPreserve').value);
  const job=await api('/api/cartoon',{method:'POST',body:form});
  const cartoonUrl=await waitFor(job.id,'Membuat ilustrasi kartun',5,58);
  setProgress(62,'Menghapus background dengan AI…');
  const bg=await api('/api/remove-background',{method:'POST',headers:{'content-type':'application/json'},body:JSON.stringify({image_url:cartoonUrl})});
  resultUrl=await waitFor(bg.id,'Memisahkan objek dan merapikan transparansi',64,96);
  setProgress(100,'Selesai! PNG transparan siap diunduh.');
  const imageResponse=await fetch(endpoint('/api/download?url='+encodeURIComponent(resultUrl)));
  if(!imageResponse.ok)throw new Error('Tidak bisa memuat gambar hasil.');const blob=await imageResponse.blob();
  if(resultBlobUrl)URL.revokeObjectURL(resultBlobUrl);resultBlobUrl=URL.createObjectURL(blob);
  resultImage.src=resultBlobUrl;result.hidden=false;
  $('downloadAiPng').onclick=()=>{const a=document.createElement('a');a.href=resultBlobUrl;a.download=(file.name.replace(/\.[^.]+$/,'')||'neuro-cartoon')+'-cartoon-hd-transparent.png';a.click();};
  $('traceAiSvg').onclick=()=>{const aiFile=new File([blob],(file.name.replace(/\.[^.]+$/,'')||'neuro-cartoon')+'-ai-cartoon.png',{type:'image/png'});const dt=new DataTransfer();dt.items.add(aiFile);const input=$('imageInput');input.files=dt.files;input.dispatchEvent(new Event('change',{bubbles:true}));$('cartoonMode').checked=false;$('transparent').checked=true;$('preset').value='detailed';$('processBtn').click();document.getElementById('workspace').scrollIntoView({behavior:'smooth'});};
  result.scrollIntoView({behavior:'smooth',block:'nearest'});
 }catch(e){console.error(e);setProgress(0,'Gagal: '+e.message);setStatus(e.message);}
 finally{runBtn.disabled=false;}
});
checkWorker();
})();