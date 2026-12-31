// Jalan di server Cloudflare. Isi BOT_TOKEN dan CHAT_ID di Settings > Variables and Secrets.
const TEXT={yes:'💖 Dia jawab YES!',no:'Dia pencet "No". Mungkin masih mikir.',signed:'📝 Kontraknya sudah ditandatangani!'};
async function jawab(request,env){
  const origin=request.headers.get('origin');
  if(origin!==new URL(request.url).origin) return new Response('forbidden',{status:403});
  const {type,sign}=await request.json().catch(()=>({}));
  if(!Object.hasOwn(TEXT,type)) return new Response('bad request',{status:400});
  const api=`https://api.telegram.org/bot${env.BOT_TOKEN}/`;
  const form=new FormData();
  form.append('chat_id',env.CHAT_ID);
  let method='sendMessage';
  if(type==='signed'&&typeof sign==='string'&&sign.startsWith('data:image/png;base64,')&&sign.length<300000){
    const bytes=Uint8Array.from(atob(sign.split(',')[1]),c=>c.charCodeAt(0));
    form.append('photo',new Blob([bytes],{type:'image/png'}),'tanda-tangan.png');
    form.append('caption',TEXT[type]);
    method='sendPhoto';
  } else form.append('text',TEXT[type]);
  const r=await fetch(api+method,{method:'POST',body:form});
  return new Response(r.ok?'ok':'gagal',{status:r.ok?200:502});
}

export default {
  async fetch(request,env){
    if(new URL(request.url).pathname==='/api/jawab')
      return request.method==='POST'?jawab(request,env):new Response('method not allowed',{status:405});
    return env.ASSETS.fetch(request);
  }
};
