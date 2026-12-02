"use strict";
const $=id=>document.getElementById(id);
const rsvp=$('rsvpDialog'),cal=$('calendarDialog');
const reminder=$('rsvpReminderDialog');
window.setTimeout(()=>{if(!reminder.open&&!rsvp.open&&!cal.open)reminder.showModal();},350);
function openCalendar(){cal.showModal();}
$('date').onclick=openCalendar;$('calendarShortcut').onclick=openCalendar;
$('openRsvp').onclick=()=>rsvp.showModal();
$('reminderRsvp').onclick=function(){
  reminder.close();
  window.setTimeout(()=>{if(!rsvp.open)rsvp.showModal();},50);
};
$('dateText').onclick=()=>openCalendar();
for(const d of [rsvp,cal,reminder]){d.addEventListener('click',e=>{if(e.target===d){const rect=d.getBoundingClientRect();if(e.clientX<rect.left||e.clientX>rect.right||e.clientY<rect.top||e.clientY>rect.bottom)d.close();}});}
document.querySelectorAll('[data-close]').forEach(b=>b.onclick=()=>b.closest('dialog').close());
for(const id of ['adults','children']){for(let i=0;i<=10;i++)$(id).add(new Option(i,i));}$('adults').value='1';
const f=$('rsvpForm');function attendanceChanged(){const yes=f.elements.attendance.value==='Yes';$('guestCounts').hidden=!yes;$('adults').disabled=!yes;$('children').disabled=!yes;}
f.querySelectorAll('[name=attendance]').forEach(el=>el.addEventListener('change',attendanceChanged));attendanceChanged();
let pendingId='';const newId=()=>globalThis.crypto?.randomUUID?.()||`${Date.now()}-${Math.random().toString(36).slice(2)}`;
f.addEventListener('input',()=>{if(!$('submit').disabled)pendingId='';});
f.addEventListener('submit',async e=>{e.preventDefault();if($('submit').disabled)return;const data=Object.fromEntries(new FormData(f));for(const k of ['guestName','contact','message'])data[k]=data[k].trim();data.adults=Number(data.adults||0);data.children=Number(data.children||0);if(!data.guestName){$('status').textContent='Please enter your name.';return;}if(data.attendance==='Yes'&&data.adults+data.children===0){$('status').textContent='Please select at least one guest.';return;}if(data.attendance==='No')data.adults=data.children=0;data.requestId=pendingId||(pendingId=newId());$('status').textContent='';$('submit').disabled=true;$('submit').textContent='Sending…';
try{const res=await fetch('/api/rsvp',{method:'POST',headers:{'Content-Type':'application/json'},body:JSON.stringify(data),signal:AbortSignal.timeout(30000)});const result=await res.json();if(!res.ok||result.ok!==true)throw new Error(result.message||'Unable to save your response. Please try again.');$('thanksText').textContent=data.attendance==='Yes'?`Thank you, ${data.guestName}. Your RSVP has been saved, and we cannot wait to celebrate with you!`:`Thank you for letting us know, ${data.guestName}. We will miss you!`;pendingId='';f.reset();$('adults').value='1';attendanceChanged();$('rsvp').hidden=true;$('thanks').hidden=false;$('thanksTitle').focus();}catch(err){$('status').textContent=err.name==='TimeoutError'?'Your response was not confirmed. Please try again.':(err.message.startsWith('RSVP')||err.message.startsWith('Unable')?err.message:'Unable to confirm your response. Please try again.');}finally{$('submit').disabled=false;$('submit').textContent='Send My RSVP ♡';}});
    // Original synthesized music-box arrangement of the public-domain birthday melody.
    const melody=[[67,.5],[67,.5],[69,1],[67,1],[72,1],[71,2],[67,.5],[67,.5],[69,1],[67,1],[74,1],[72,2],[67,.5],[67,.5],[79,1],[76,1],[72,1],[71,1],[69,2],[77,.5],[77,.5],[76,1],[72,1],[74,1],[72,2.7]];
    let audio,master,loop,playing=false,musicStarted=false,musicOptOut=false;
    function note(midi,start,duration,volume){const hz=440*Math.pow(2,(midi-69)/12);[1,2,3].forEach((harm,i)=>{const o=audio.createOscillator(),g=audio.createGain();o.type='sine';o.frequency.value=hz*harm;const amp=volume*[1,.16,.045][i];g.gain.setValueAtTime(.0001,start);g.gain.exponentialRampToValueAtTime(amp,start+.012);g.gain.exponentialRampToValueAtTime(.0001,start+duration+.24);o.connect(g);g.connect(master);o.start(start);o.stop(start+duration+.26);});}
    function phrase(){if(!playing)return;let t=audio.currentTime+.06;const beat=.53;melody.forEach(([m,d],i)=>{note(m,t,d*beat*.85,.16);if([2,8,14,21].includes(i))note(m-24,t,.7,.035);t+=d*beat;});loop=setTimeout(phrase,(t-audio.currentTime+1.7)*1000);}
    function syncMusic(){ $('music').setAttribute('aria-pressed',String(playing));$('musicLabel').textContent=playing?'Pause music':'Play music';}
    async function startMusic(){if(playing)return;try{if(!audio){const AC=window.AudioContext||window.webkitAudioContext;if(!AC)return;audio=new AC();master=audio.createGain();master.gain.value=.55;master.connect(audio.destination);}await audio.resume();if(playing)return;playing=true;musicStarted=true;master.gain.setValueAtTime(.55,audio.currentTime);phrase();syncMusic();}catch(_){playing=false;syncMusic();}}
    function stopMusic(){musicOptOut=true;playing=false;clearTimeout(loop);if(audio){master.gain.setValueAtTime(0,audio.currentTime);audio.suspend().catch(()=>{});audio.close().catch(()=>{});audio=null;}syncMusic();}
    $('music').onclick=()=>{if(playing)stopMusic();else{musicOptOut=false;startMusic();}};

// Browsers require a gesture before audio playback. Keep explicit mute preference.
document.addEventListener('click',e=>{if(!e.target.closest('#music')&&!musicStarted&&!musicOptOut)startMusic();},{passive:true});

const birthday=new Date('2027-01-16T14:00:00+08:00');
function updateCountdown(){
  let remaining=Math.max(0,birthday.getTime()-Date.now());
  const days=Math.floor(remaining/86400000);remaining-=days*86400000;
  const hours=Math.floor(remaining/3600000);remaining-=hours*3600000;
  const minutes=Math.floor(remaining/60000);remaining-=minutes*60000;
  const seconds=Math.floor(remaining/1000);
  $('countDays').textContent=String(days);
  $('countHours').textContent=String(hours).padStart(2,'0');
  $('countMinutes').textContent=String(minutes).padStart(2,'0');
  $('countSeconds').textContent=String(seconds).padStart(2,'0');
  if(Date.now()>=birthday.getTime()){
    const popupLabel=document.querySelector('.popup-countdown-label');
    if(popupLabel)popupLabel.textContent='Today we celebrate!';
  }
}
updateCountdown();
setInterval(updateCountdown,1000);
