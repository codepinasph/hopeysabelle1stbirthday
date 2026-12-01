export default async function handler(req,res){
  res.setHeader('Cache-Control','no-store');
  if(req.method!=='POST'){res.setHeader('Allow','POST');return res.status(405).json({ok:false,message:'Method not allowed.'});}
  const url=process.env.GOOGLE_APPS_SCRIPT_URL,secret=process.env.RSVP_SHARED_SECRET;
  if(!url||!secret)return res.status(503).json({ok:false,message:'RSVP is not connected yet. Please contact the hosts.'});
  let data;try{data=typeof req.body==='string'?JSON.parse(req.body):req.body;}catch{return res.status(400).json({ok:false,message:'Invalid response.'});}
  const validText=(v,n,required=false)=>typeof v==='string'&&v.trim().length<=n&&(!required||v.trim().length>0);
  if(!data||data.website||!validText(data.guestName,100,true)||!validText(data.contact,40)||!validText(data.message,500)||!validText(data.requestId,100,true)||!(/^[a-zA-Z0-9-]{10,100}$/).test(data.requestId)||!['Yes','No'].includes(data.attendance)||![data.adults,data.children].every(n=>Number.isInteger(n)&&n>=0&&n<=10)||(data.attendance==='Yes'&&data.adults+data.children===0))return res.status(400).json({ok:false,message:'RSVP details are invalid. Please check your response.'});
  try{
    const endpoint=new URL(url);if(endpoint.protocol!=='https:'||endpoint.hostname!=='script.google.com'||!endpoint.pathname.endsWith('/exec'))throw Error('Invalid endpoint');
    const clean={guestName:data.guestName,contact:data.contact,message:data.message,attendance:data.attendance,adults:data.attendance==='Yes'?data.adults:0,children:data.attendance==='Yes'?data.children:0,requestId:data.requestId,website:''};
    const upstream=await fetch(endpoint,{method:'POST',headers:{'Content-Type':'application/json'},body:JSON.stringify({secret,data:clean}),redirect:'follow',signal:AbortSignal.timeout(24000)});
    if(!upstream.ok|| (await upstream.json()).ok!==true)throw Error('Not confirmed');
    return res.status(200).json({ok:true});
  }catch{return res.status(502).json({ok:false,message:'Unable to confirm your RSVP. Please try again.'});}
}
