const REPLICATE = "https://api.replicate.com/v1";
const BG_VERSION = "851-labs/background-remover:a029dff38972b5fda4ec5d75d7d1cd25aeff621d2cf4946a41055d7db66b80bc";
const ALLOWED_ORIGIN = "https://zidan121.github.io";
const json = (data, status=200, origin=ALLOWED_ORIGIN) => new Response(JSON.stringify(data), {status, headers:{"content-type":"application/json; charset=utf-8","access-control-allow-origin":origin,"access-control-allow-methods":"GET,POST,OPTIONS","access-control-allow-headers":"Content-Type","vary":"Origin","cache-control":"no-store"}});
const cors = (origin) => origin===ALLOWED_ORIGIN ? ALLOWED_ORIGIN : "null";
function outputUrl(output) {
  if (typeof output==="string") return output;
  if (Array.isArray(output)) { for (const item of output) { const u=outputUrl(item); if(u) return u; } }
  if (output && typeof output==="object") {
    for (const key of ["url","image","output"]) { const u=outputUrl(output[key]); if(u) return u; }
  }
  return null;
}
async function replicate(path, token, init={}) {
  const response=await fetch(REPLICATE+path,{...init,headers:{authorization:"Bearer "+token,"content-type":"application/json","prefer":"wait=10",...(init.headers||{})}});
  const data=await response.json().catch(()=>({}));
  if(!response.ok) throw new Error(data.detail||data.error||("Replicate API error "+response.status));
  return data;
}
export default {
 async fetch(request, env) {
  const url=new URL(request.url), origin=request.headers.get("Origin")||"";
  const allow=cors(origin);
  if(request.method==="OPTIONS") return new Response(null,{status:204,headers:{"access-control-allow-origin":allow,"access-control-allow-methods":"GET,POST,OPTIONS","access-control-allow-headers":"Content-Type","access-control-max-age":"86400","vary":"Origin"}});
  if(origin && origin!==ALLOWED_ORIGIN) return json({error:"Origin tidak diizinkan."},403,allow);
  if(url.pathname==="/api/health") return json({ok:true,provider:"Replicate",configured:Boolean(env.REPLICATE_API_TOKEN)},200,allow);
  if(!env.REPLICATE_API_TOKEN) return json({error:"REPLICATE_API_TOKEN belum dipasang sebagai Worker secret."},503,allow);
  try {
   if(url.pathname==="/api/cartoon" && request.method==="POST") {
    const form=await request.formData(), file=form.get("image"), style=String(form.get("style")||"truck-cartoon");
    if(!(file instanceof File)) return json({error:"File gambar tidak ditemukan."},400,allow);
    if(file.size>8*1024*1024) return json({error:"Ukuran gambar maksimal 8 MB untuk proses AI."},413,allow);
    if(!file.type.startsWith("image/")) return json({error:"File harus berupa gambar."},400,allow);
    const bytes=new Uint8Array(await file.arrayBuffer());
    let binary=""; for(let i=0;i<bytes.length;i+=0x8000) binary+=String.fromCharCode(...bytes.subarray(i,i+0x8000));
    const dataUri="data:"+file.type+";base64,"+btoa(binary);
    const stylePrompts={
      "truck-cartoon":"Create a premium commercial 2D cartoon vector-style illustration of the EXACT vehicle in the reference photo. Preserve the same vehicle identity, truck body shape, cabin design, cargo dimensions, grille, windshield, mirrors, wheels, decorations, stickers, lettering placement and original camera angle. Keep all visible vehicle details recognizable and in their original positions. Use crisp confident dark outlines, clean closed shapes, vibrant but faithful colors, smooth cel shading, subtle highlights and professional polished signwriting/vehicle illustration craftsmanship. Isolate the entire vehicle as one complete subject. Do not redesign, add parts, remove details, crop wheels or crop the roof.",
      "clean-vector":"Turn the exact subject in the reference photo into a polished professional vector illustration. Preserve silhouette, proportions, small identifying details, color placement and camera angle. Use clean smooth vector contours, controlled color blocks, subtle gradients and precise edges. Keep the entire subject.",
      "comic":"Transform the exact subject into a high-quality comic-book illustration. Preserve its identity, silhouette, proportions, details, and original angle. Use confident ink outlines, rich colors, controlled cel shading and crisp highlights. Keep the entire subject."
    };
    const preservation=preserve==="high"?"Maximum fidelity: do not invent, simplify, or omit small identifying details; retain the exact vehicle markings and original proportions.":preserve==="stylized"?"Use a stronger stylized cartoon treatment while keeping the exact object silhouette, key parts and distinctive markings recognizable.":"Balance faithful object preservation with a clearly illustrated cartoon finish.";
    const prompt=(stylePrompts[style]||stylePrompts["truck-cartoon"])+" "+preservation+" Output only the subject on a perfectly transparent background if supported; otherwise use a plain solid white background that can be removed in the next step. No scenery, no forest, no road, no extra objects, no captions, no watermark. Keep the composition centered with comfortable padding.";
    const prediction=await replicate("/models/prunaai/p-image-edit/predictions",env.REPLICATE_API_TOKEN,{method:"POST",body:JSON.stringify({input:{images:[dataUri],prompt,turbo:true,no_op:false,aspect_ratio:"match_input_image"}})});
    return json({id:prediction.id,status:prediction.status||"starting",provider:"Replicate"},202,allow);
   }
   if(url.pathname==="/api/remove-background" && request.method==="POST") {
    const body=await request.json(), image=String(body.image_url||"");
    if(!image.startsWith("https://replicate.delivery/")) return json({error:"URL gambar keluaran AI tidak valid."},400,allow);
    const prediction=await replicate("/predictions",env.REPLICATE_API_TOKEN,{method:"POST",body:JSON.stringify({version:BG_VERSION,input:{image,format:"png",threshold:0,reverse:false,background_type:"rgba"}})});
    return json({id:prediction.id,status:prediction.status||"starting"},202,allow);
   }
   const match=url.pathname.match(/^\/api\/predictions\/([a-zA-Z0-9_-]+)$/);
   if(match && request.method==="GET") {
    const prediction=await replicate("/predictions/"+match[1],env.REPLICATE_API_TOKEN,{method:"GET"});
    return json({id:prediction.id,status:prediction.status,output:outputUrl(prediction.output),error:prediction.error||null,logs:prediction.logs||null},200,allow);
   }
   if(url.pathname==="/api/download" && request.method==="GET") {
    const target=url.searchParams.get("url")||"";
    if(!target.startsWith("https://replicate.delivery/")) return json({error:"URL download tidak valid."},400,allow);
    const upstream=await fetch(target);
    if(!upstream.ok) return json({error:"Gagal mengambil hasil gambar dari provider."},upstream.status,allow);
    return new Response(upstream.body,{status:200,headers:{"content-type":"image/png","content-disposition":"attachment; filename=neuro-cartoon-transparent.png","access-control-allow-origin":allow,"access-control-allow-methods":"GET,POST,OPTIONS","vary":"Origin","cache-control":"no-store"}});
   }
   return json({error:"Endpoint tidak ditemukan."},404,allow);
  } catch(error) {
   return json({error:error.message||"Terjadi kesalahan saat memproses gambar."},500,allow);
  }
 }
};
