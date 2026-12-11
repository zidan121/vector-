(() => {
'use strict';
const $=id=>document.getElementById(id);
const run=$('runLocalAi'); if(!run)return;
const status=$('aiModelStatus'),progress=$('localAiProgress'),bar=$('localAiProgressBar'),progressText=$('localAiProgressText'),resultBox=$('localAiResult'),resultImg=$('localAiImage');
const cartoonModels={
 hayao:'https://huggingface.co/vumichien/AnimeGANv2_Hayao/resolve/main/AnimeGANv2_Hayao.onnx',
 paprika:'https://huggingface.co/vumichien/AnimeGANv2_Paprika/resolve/main/AnimeGANv2_Paprika.onnx',
 shinkai:'https://huggingface.co/vumichien/AnimeGANv2_Shinkai/resolve/main/AnimeGANv2_Shinkai.onnx'
};
const modelCache=new Map();let bgPipe=null,outputBlob=null,outputUrl=null;
function say(text,ok=false){status.innerHTML='<span class="ai-dot '+(ok?'ready':'')+'"></span><span>'+text+'</span>';}
function progressTo(p,t){progress.hidden=false;bar.style.width=p+'%';progressText.textContent=t;}
function loadImage(file){return new Promise((resolve,reject)=>{const u=URL.createObjectURL(file),im=new Image();im.onload=()=>{URL.revokeObjectURL(u);resolve(im)};im.onerror=()=>{URL.revokeObjectURL(u);reject(new Error('Gambar tidak bisa dibaca.'))};im.src=u;});}
function canvasOf(w,h){const c=document.createElement('canvas');c.width=w;c.height=h;return c;}
function resizedDims(w,h,max){const scale=Math.min(1,max/Math.max(w,h));return [Math.max(32,Math.round(w*scale)),Math.max(32,Math.round(h*scale))];}
async function getSession(style){
 if(modelCache.has(style))return modelCache.get(style);
 const url=cartoonModels[style];progressTo(8,'Mengunduh model kartun AI (pertama kali)…');
 const response=await fetch(url,{mode:'cors'});if(!response.ok)throw new Error('Model kartun tidak dapat diunduh ('+response.status+').');
 const bytes=await response.arrayBuffer();
 const session=await ort.InferenceSession.create(bytes,{executionProviders:['wasm'],graphOptimizationLevel:'all'});
 modelCache.set(style,session);return session;
}
async function getBgPipeline(){
 if(bgPipe)return bgPipe;
 progressTo(64,'Memuat model AI penghapus background…');
 const {pipeline,env}=await import('https://cdn.jsdelivr.net/npm/@huggingface/transformers@3.7.2');
 env.allowLocalModels=false;env.useBrowserCache=true;
 try{bgPipe=await pipeline('image-segmentation','kittypdf/RMBG-1.4-transformersjs',{device:'webgpu',dtype:'fp16'});}
 catch(e){console.warn('WebGPU unavailable, falling back to WASM',e);bgPipe=await pipeline('image-segmentation','kittypdf/RMBG-1.4-transformersjs',{device:'wasm',dtype:'q8'});}
 return bgPipe;
}
async function cartoonize(file){
 const style=$('localCartoonStyle').value,max=+$('localMaxSize').value,strength=+$('localStrength').value/100;
 const im=await loadImage(file),[w,h]=resizedDims(im.naturalWidth,im.naturalHeight,max);
 const multiple=32,pw=Math.ceil(w/multiple)*multiple,ph=Math.ceil(h/multiple)*multiple;
 const inputCanvas=canvasOf(pw,ph),ctx=inputCanvas.getContext('2d',{willReadFrequently:true});
 ctx.fillStyle='#fff';ctx.fillRect(0,0,pw,ph);ctx.drawImage(im,0,0,w,h);
 const pixels=ctx.getImageData(0,0,pw,ph).data,values=new Float32Array(pw*ph*3);
 for(let i=0,j=0;i<pixels.length;i+=4){values[j++]=pixels[i]/127.5-1;values[j++]=pixels[i+1]/127.5-1;values[j++]=pixels[i+2]/127.5-1;}
 const session=await getSession(style);
 ort.env.wasm.wasmPaths='https://cdn.jsdelivr.net/npm/onnxruntime-web@1.20.1/dist/';ort.env.wasm.numThreads=1;const inputName=session.inputNames[0],outputName=session.outputNames[0];
 progressTo(38,'AI sedang menggambar ulang foto menjadi kartun…');
 const tensor=new ort.Tensor('float32',values,[1,ph,pw,3]);
 const outputs=await session.run({[inputName]:tensor}),out=outputs[outputName];
 if(!out)throw new Error('Output model kartun tidak ditemukan.');
 const outCanvas=canvasOf(pw,ph),outCtx=outCanvas.getContext('2d'),imageData=outCtx.createImageData(pw,ph);
 for(let i=0,j=0;i<imageData.data.length;i+=4){const a=Math.max(0,Math.min(255,(out.data[j++]+1)*127.5)),b=Math.max(0,Math.min(255,(out.data[j++]+1)*127.5)),c=Math.max(0,Math.min(255,(out.data[j++]+1)*127.5));const orig=i/4*3;const sourceIndex=(Math.floor(orig/3)*4);imageData.data[i]=a*strength+pixels[sourceIndex]*(1-strength);imageData.data[i+1]=b*strength+pixels[sourceIndex+1]*(1-strength);imageData.data[i+2]=c*strength+pixels[sourceIndex+2]*(1-strength);imageData.data[i+3]=255;}
 outCtx.putImageData(imageData,0,0);
 const finalCanvas=canvasOf(w,h);finalCanvas.getContext('2d').drawImage(outCanvas,0,0,pw,ph,0,0,w,h);
 return finalCanvas;
}
async function removeBg(canvas){
 const pipe=await getBgPipeline();progressTo(76,'AI sedang memisahkan objek dari background…');
 const blob=await new Promise(resolve=>canvas.toBlob(resolve,'image/png'));
 const file= new File([blob],'cartoon.png',{type:'image/png'});
 const segments=await pipe(file);
 if(!segments||!segments.length||!segments[0].mask)throw new Error('Model penghapus background tidak menghasilkan mask.');
 const mask=segments[0].mask,maskCanvas=canvasOf(mask.width,mask.height),mctx=maskCanvas.getContext('2d'),md=mctx.createImageData(mask.width,mask.height);
 const raw=mask.data;
 for(let i=0,j=0;i<raw.length;i++){let v=raw[i];if(raw.length===mask.width*mask.height*4){v=raw[i*4];}md.data[j++]=255;md.data[j++]=255;md.data[j++]=255;md.data[j++]=Math.max(0,Math.min(255,v));}
 mctx.putImageData(md,0,0);
 const alphaCanvas=canvasOf(canvas.width,canvas.height),actx=alphaCanvas.getContext('2d');actx.drawImage(canvas,0,0);
 const alpha=canvasOf(canvas.width,canvas.height),alctx=alpha.getContext('2d');alctx.drawImage(maskCanvas,0,0,canvas.width,canvas.height);
 const src=actx.getImageData(0,0,canvas.width,canvas.height),a=alctx.getImageData(0,0,canvas.width,canvas.height).data;
 for(let i=0;i<src.data.length;i+=4){src.data[i+3]=a[i+3];}
 actx.putImageData(src,0,0);return alphaCanvas;
}
function download(blob,name){const a=document.createElement('a'),u=URL.createObjectURL(blob);a.href=u;a.download=name;a.click();setTimeout(()=>URL.revokeObjectURL(u),30000);}
$('localStrength').addEventListener('input',e=>$('localStrengthValue').textContent=e.target.value+'%');
run.addEventListener('click',async()=>{
 const file=$('imageInput').files[0];if(!file){alert('Upload foto terlebih dahulu pada bagian Gambar sumber.');return;}
 run.disabled=true;resultBox.hidden=true;
 try{
  progressTo(3,'Menyiapkan pemrosesan lokal…');
  let canvas=await cartoonize(file);
  if($('localBgRemoval').value==='yes')canvas=await removeBg(canvas);
  progressTo(96,'Menyiapkan PNG transparan…');
  outputBlob=await new Promise(resolve=>canvas.toBlob(resolve,'image/png'));
  if(!outputBlob)throw new Error('Gagal membuat PNG.');
  if(outputUrl)URL.revokeObjectURL(outputUrl);outputUrl=URL.createObjectURL(outputBlob);resultImg.src=outputUrl;resultBox.hidden=false;
  $('downloadLocalAi').onclick=()=>download(outputBlob,(file.name.replace(/\.[^.]+$/,'')||'neuro-vector')+'-cartoon-hd.png');
  $('traceLocalAi').onclick=()=>{
   const converted=new File([outputBlob],'ai-cartoon.png',{type:'image/png'}),dt=new DataTransfer();dt.items.add(converted);const input=$('imageInput');input.files=dt.files;input.dispatchEvent(new Event('change',{bubbles:true}));$('cartoonMode').checked=false;$('transparent').checked=true;$('preset').value='detailed';$('processBtn').click();$('workspace').scrollIntoView({behavior:'smooth'});
  };
  progressTo(100,'Selesai! Foto diproses di perangkat ini.');say('Model AI siap · pemrosesan lokal tanpa API.',true);
 }catch(e){console.error(e);progressTo(0,'Gagal: '+e.message);say('Gagal memuat/menjalankan model: '+e.message);}
 finally{run.disabled=false;}
});
say('AI lokal siap. Model akan diunduh saat tombol dipakai.');run.disabled=false;
})();