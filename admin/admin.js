/* BarberPro AI Command Centre — secure admin workspace */
(async()=>{
 const URL="https://plokfuphzuyqtlbkjchp.supabase.co",KEY="sb_publishable_0uV82cRokH-vR61SZWBE1g_ykq8iBCH",ADMIN="00969825-e0d5-4a9b-9b83-81ec1bce6063";
 const db=window.supabase.createClient(URL,KEY),$=id=>document.getElementById(id),money=n=>"₦"+Number(n||0).toLocaleString("en-NG");
 const safe=v=>String(v??"").replace(/[&<>"']/g,c=>({"&":"&amp;","<":"&lt;",">":"&gt;",'"':"&quot;","'":"&#39;"}[c]));
 const today=new Date(),todayISO=[today.getFullYear(),String(today.getMonth()+1).padStart(2,"0"),String(today.getDate()).padStart(2,"0")].join("-");
 $("todayLabel").textContent=today.toLocaleDateString("en-NG",{weekday:"long",day:"numeric",month:"long",year:"numeric"});
 const {data:{session},error:sessionError}=await db.auth.getSession();
 if(sessionError||!session||session.user.id!==ADMIN){location.replace("../index.html");return;}
 $("status").textContent="Administrator access verified · Live business data connected.";
 $("logout").addEventListener("click",async()=>{await db.auth.signOut();location.replace("../index.html");});
 let soundOn=true,lastSeen=new Set(),firstLoad=true,toastTimer;
 function toast(msg){const el=$("toast");el.textContent=msg;el.classList.add("show");clearTimeout(toastTimer);toastTimer=setTimeout(()=>el.classList.remove("show"),4200);}
 function ping(){if(!soundOn)return;try{const C=window.AudioContext||window.webkitAudioContext;if(!C)return;const c=new C(),o=c.createOscillator(),g=c.createGain();o.connect(g);g.connect(c.destination);o.frequency.value=740;g.gain.setValueAtTime(.08,c.currentTime);g.gain.exponentialRampToValueAtTime(.001,c.currentTime+.24);o.start();o.stop(c.currentTime+.24);o.onended=()=>c.close();}catch(_){}}
 $("soundToggle").addEventListener("click",()=>{soundOn=!soundOn;$("soundToggle").textContent="Sound: "+(soundOn?"On":"Off");});
 let appointments=[],expenses=[],customers=[],services=[],notifications=[];
 async function loadDeliveryHistory(){
  const {data,error}=await db.from("notification_delivery_log").select("id,recipient_type,channel,event_type,recipient,status,error_message,created_at").order("created_at",{ascending:false}).limit(30);
  if(error){$("notificationHistory").innerHTML='<p class="bp-empty">Delivery history unavailable: '+safe(error.message)+'</p>';return;}
  const rows=data||[];
  const delivery=rows.map(n=>'<article class="bp-alert"><span class="bp-alert-dot"></span><div><h3>'+safe(n.event_type.replaceAll("_"," "))+' · '+safe(n.channel)+' · '+safe(n.status)+'</h3><p>'+safe(n.recipient_type)+' · '+safe(n.recipient||"No recipient")+(n.error_message?" · "+safe(n.error_message):"")+'</p></div><time>'+new Date(n.created_at).toLocaleString("en-NG",{dateStyle:"short",timeStyle:"short"})+'</time></article>').join("");
  const current=$("notificationHistory").innerHTML;
  $("notificationHistory").innerHTML=delivery+(current?'<h3 class="bp-kicker">IN-DASHBOARD ACTIVITY</h3>'+current:"")||'<p class="bp-empty">No delivery attempts recorded yet.</p>';
 }
 async function loadNotificationPreferences(){
  const {data,error}=await db.from("notification_preferences").select("*").eq("admin_user_id",ADMIN).maybeSingle();
  if(error){$("notificationStatus").textContent="Settings unavailable";toast("Notification settings could not load: "+error.message);return;}
  const p=data||{new_booking_email:true,new_booking_push:true,customer_confirmation_email:true,customer_cancellation_email:true,admin_status_email:true};
  $("prefBookingEmail").checked=p.new_booking_email;$("prefBookingPush").checked=p.new_booking_push;
  $("prefCustomerConfirm").checked=p.customer_confirmation_email;$("prefCustomerCancel").checked=p.customer_cancellation_email;$("prefAdminStatus").checked=p.admin_status_email;
  $("notificationStatus").textContent="Preferences loaded";
 }
 $("saveNotificationPrefs").addEventListener("click",async()=>{
  const payload={admin_user_id:ADMIN,new_booking_email:$("prefBookingEmail").checked,new_booking_push:$("prefBookingPush").checked,customer_confirmation_email:$("prefCustomerConfirm").checked,customer_cancellation_email:$("prefCustomerCancel").checked,admin_status_email:$("prefAdminStatus").checked,updated_at:new Date().toISOString()};
  const {error}=await db.from("notification_preferences").upsert(payload,{onConflict:"admin_user_id"});
  if(error){$("notificationStatus").textContent="Save failed";toast("Could not save settings: "+error.message);return;}
  $("notificationStatus").textContent="Saved";toast("Notification preferences saved.");
 });
 function decodeVapidKey(value){
  const padding="=".repeat((4-value.length%4)%4);
  const base64=(value+padding).replace(/-/g,"+").replace(/_/g,"/");
  const raw=atob(base64),output=new Uint8Array(raw.length);
  for(let i=0;i<raw.length;i++)output[i]=raw.charCodeAt(i);
  return output;
 }
 async function savePushSubscription(subscription){
  const {error}=await db.functions.invoke("barberpro-push",{body:{action:"subscribe",subscription:subscription.toJSON()}});
  if(error)throw error;
 }
 async function refreshPushStatus(){
  const help=$("pushHelp"),button=$("enableBrowserAlerts");
  if(!("serviceWorker" in navigator)||!("PushManager" in window)||!("Notification" in window)){
   help.textContent="This browser does not support background push notifications. In-dashboard alerts remain available.";return;
  }
  try{
   const permission=Notification.permission;
   if(permission==="denied"){help.textContent="Notifications are blocked for BarberPro in this browser. Allow them in the browser's site settings to restore phone alerts.";button.disabled=false;button.textContent="Open notification setup";return;}
   const registration=await navigator.serviceWorker.getRegistration("../")||await navigator.serviceWorker.register("../sw.js",{scope:"../"});
   const subscription=await registration.pushManager.getSubscription();
   if(subscription&&permission==="granted"){
    await savePushSubscription(subscription);
    help.textContent="Phone notifications are enabled on this device. BarberPro remembers this subscription; you do not need to enable it every time.";
    button.textContent="Phone notifications enabled ✓";button.disabled=true;return;
   }
   help.textContent=permission==="granted"?"Permission is already allowed. Finish the one-time device registration below.":"Enable phone notifications once on this device. Your browser will remember the permission and subscription.";
   button.disabled=false;button.textContent="Enable phone notifications once";
  }catch(error){
   console.warn("Could not restore BarberPro push status:",error);
   help.textContent="Could not check this device's saved notification subscription. Tap Enable once to retry.";
   button.disabled=false;
  }
 }
 async function enableBackgroundPush(){
  const button=$("enableBrowserAlerts"),help=$("pushHelp");
  if(!("serviceWorker" in navigator)||!("PushManager" in window)||!("Notification" in window)){
   help.textContent="This browser does not support background push notifications. In-dashboard alerts remain available.";return;
  }
  button.disabled=true;button.textContent="Connecting…";
  let permission=Notification.permission;
  if(permission!=="granted")permission=await Notification.requestPermission();
  if(permission!=="granted"){
   help.textContent=permission==="denied"?"Notifications are blocked. Allow them in your browser's site settings, then return here.":"Notification permission was not granted. You can enable it later.";
   button.disabled=false;button.textContent="Enable phone notifications once";return;
  }
  help.textContent="Registering this device with BarberPro…";
  const registration=await navigator.serviceWorker.getRegistration("../")||await navigator.serviceWorker.register("../sw.js",{scope:"../"});
  await navigator.serviceWorker.ready;
  const {data:config,error:configError}=await db.functions.invoke("barberpro-push",{body:{action:"public_key"}});
  if(configError||!config?.public_key)throw new Error("The push sender's VAPID public key is not configured in Supabase. Device permission alone cannot deliver background alerts.");
  let subscription=await registration.pushManager.getSubscription();
  if(!subscription)subscription=await registration.pushManager.subscribe({userVisibleOnly:true,applicationServerKey:decodeVapidKey(config.public_key)});
  await savePushSubscription(subscription);
  help.textContent="Phone notifications are enabled on this device. You only need this setup once unless browser data is cleared or permission is revoked.";
  button.textContent="Phone notifications enabled ✓";button.disabled=true;
  toast("BarberPro notifications enabled for this device.");
 }
 $("enableBrowserAlerts").addEventListener("click",async()=>{
  try{await enableBackgroundPush();}
  catch(error){console.error("Push setup:",error);$("pushHelp").textContent=error?.message||"Could not connect this device. Please try again.";const button=$("enableBrowserAlerts");button.disabled=false;button.textContent="Retry phone notification setup";toast("Push setup is not complete yet.");}
 });
 function browserAlert(title,body){
  if(document.hidden&&"Notification" in window&&Notification.permission==="granted"){
   try{new Notification(title,{body,icon:"../favicon.ico",tag:"barberpro-booking"});}catch(_){}
  }
 }

 function renderNotifications(){
  const unread=notifications.filter(n=>!n.read_at).length;$("unreadCount").textContent=unread;
  const markup=notifications.slice(0,8).map(n=>'<article class="bp-alert '+(!n.read_at?"unread":"")+'"><span class="bp-alert-dot"></span><div><h3>'+safe(n.title)+'</h3><p>'+safe(n.message)+'</p></div><time>'+new Date(n.created_at).toLocaleString("en-NG",{dateStyle:"short",timeStyle:"short"})+'</time></article>').join("")||'<p class="bp-empty">No alerts yet. New bookings will appear here.</p>';
  $("liveAlerts").innerHTML=markup;$("notificationHistory").innerHTML=notifications.slice(0,25).map(n=>'<article class="bp-alert '+(!n.read_at?"unread":"")+'"><span class="bp-alert-dot"></span><div><h3>'+safe(n.title)+'</h3><p>'+safe(n.message)+'</p></div><time>'+new Date(n.created_at).toLocaleString("en-NG",{dateStyle:"short",timeStyle:"short"})+'</time></article>').join("")||'<p class="bp-empty">Your notification history is empty.</p>';
 }
 async function loadNotifications(){
  const {data,error}=await db.from("admin_notifications").select("id,kind,title,message,created_at,read_at").order("created_at",{ascending:false}).limit(40);
  if(error){$("liveAlerts").innerHTML='<p class="bp-empty">Alerts are unavailable: '+safe(error.message)+'</p>';return;}
  const next=data||[];
  if(!firstLoad){const fresh=next.filter(n=>!lastSeen.has(n.id));if(fresh.length){toast(fresh[0].title+" — "+fresh[0].message);ping();browserAlert(fresh[0].title,fresh[0].message);}}
  lastSeen=new Set(next.map(n=>n.id));notifications=next;renderNotifications();firstLoad=false;
 }
 $("markAllRead").addEventListener("click",async()=>{const ids=notifications.filter(n=>!n.read_at).map(n=>n.id);if(!ids.length)return;const {error}=await db.from("admin_notifications").update({read_at:new Date().toISOString()}).in("id",ids);if(error){toast("Could not update alerts.");return;}await loadNotifications();});
 function renderInsights(){
  const pending=appointments.filter(a=>a.status==="pending").length,confirmed=appointments.filter(a=>a.status==="confirmed").length,done=appointments.filter(a=>a.status==="completed").length;
  const todayCount=appointments.filter(a=>a.appointment_date===todayISO&&a.status!=="cancelled").length;
  const counts={};appointments.forEach(a=>{if(a.status!=="cancelled")counts[a.service_name]=(counts[a.service_name]||0)+1;});
  const popular=Object.entries(counts).sort((a,b)=>b[1]-a[1])[0];
  const insights=[
   ["Pending attention",pending?pending+" booking(s) are awaiting confirmation. Review them to keep customers informed.":"No pending bookings right now."],
   ["Today's schedule",todayCount?todayCount+" appointment(s) are scheduled for today. Check the time column for possible overlaps.":"No appointments are scheduled for today."],
   ["Service demand",popular?"Most booked service in the loaded records: "+popular[0]+" ("+popular[1]+" bookings).":"More bookings are needed before a popular service can be identified."],
   ["Completion rate",appointments.length?Math.round(done/appointments.length*100)+"% of recorded bookings are marked completed ("+done+" completed, "+confirmed+" confirmed).":"No booking history is available yet."]
  ];
  $("insights").innerHTML=insights.map(x=>'<article class="bp-insight"><strong>'+safe(x[0])+'</strong><p>'+safe(x[1])+'</p></article>').join("");
 }
 async function load(){
  $("status").textContent="Refreshing business records…";
  const [a,e,c,s]=await Promise.all([
   db.from("appointments").select("id,customer_id,service_name,appointment_date,appointment_time,price,discount_percent,discount_amount,final_price,status,customers(full_name,phone)").order("appointment_date",{ascending:false}).order("appointment_time",{ascending:false}).limit(250),
   db.from("expenses").select("id,description,amount,expense_date").order("expense_date",{ascending:false}).limit(100),
   db.from("customers").select("id,full_name,phone,created_at").order("created_at",{ascending:false}).limit(30),
   db.from("services").select("id,name,description,price,updated_at").order("name")
  ]);
  if(a.error){$("rows").innerHTML='<tr><td colspan="8">Could not load appointments: '+safe(a.error.message)+'</td></tr>';}else{
   appointments=a.data||[];$("total").textContent=appointments.length;$("todayBookings").textContent=appointments.filter(x=>x.appointment_date===todayISO&&x.status!=="cancelled").length;
   const sales=appointments.filter(x=>x.status==="completed").reduce((sum,x)=>sum+Number(x.final_price??x.price??0),0);$("sales").textContent=money(sales);
   $("rows").innerHTML=appointments.map(x=>'<tr><td>'+safe(x.customers?.full_name||"Customer")+'</td><td>'+safe(x.customers?.phone||"—")+'</td><td>'+safe(x.service_name)+'</td><td>'+safe(x.appointment_date)+'</td><td>'+safe(String(x.appointment_time||"").slice(0,5))+'</td><td>'+money(x.final_price??x.price)+'</td><td>'+safe(x.status)+'</td><td><select data-status-id="'+safe(x.id)+'"><option value="pending" '+(x.status==="pending"?"selected":"")+'>Pending</option><option value="confirmed" '+(x.status==="confirmed"?"selected":"")+'>Confirmed</option><option value="completed" '+(x.status==="completed"?"selected":"")+'>Completed</option><option value="cancelled" '+(x.status==="cancelled"?"selected":"")+'>Cancelled</option></select></td></tr>').join("")||'<tr><td colspan="8">No appointments yet.</td></tr>';
   document.querySelectorAll("[data-status-id]").forEach(sel=>sel.addEventListener("change",async()=>{sel.disabled=true;const appointmentId=sel.dataset.statusId;const nextStatus=sel.value;const {error}=await db.from("appointments").update({status:nextStatus}).eq("id",appointmentId);if(error){toast("Status update failed: "+error.message);sel.disabled=false;return;}if(nextStatus==="confirmed"||nextStatus==="cancelled"){toast("Status saved. Sending customer email…");const {data:notice,error:noticeError}=await db.functions.invoke("barberpro-customer-status-email",{body:{appointment_id:appointmentId,status:nextStatus}});if(noticeError||!notice?.customer_notified){toast("Status saved, but customer email was not confirmed. Check notification setup.");}else{toast(nextStatus==="confirmed"?"Appointment confirmed and customer notified.":"Appointment cancelled and customer notified.");}}else{toast("Appointment status updated.");}await load();}));
  }
  if(e.error){$("expenseRows").textContent="Expenses unavailable: "+e.error.message;}else{expenses=e.data||[];const totalCost=expenses.reduce((sum,x)=>sum+Number(x.amount||0),0);$("net").textContent=money(Number($("sales").textContent.replace(/[^0-9.-]/g,""))-totalCost);$("expenseRows").innerHTML=expenses.slice(0,8).map(x=>'<div class="bp-simple-item"><strong>'+safe(x.description)+'</strong><span>'+money(x.amount)+'<br><small>'+safe(x.expense_date)+'</small></span></div>').join("")||'<p class="bp-empty">No expenses recorded.</p>';}
  if(c.error){$("customersList").textContent="Customers unavailable.";}else{customers=c.data||[];$("customersList").innerHTML=customers.slice(0,8).map(x=>'<div class="bp-simple-item"><strong>'+safe(x.full_name)+'</strong><span>'+safe(x.phone||"—")+'<br><small>'+safe(String(x.created_at||"").slice(0,10))+'</small></span></div>').join("")||'<p class="bp-empty">No customers yet.</p>';}
  if(s.error){$("serviceManager").textContent="Services unavailable: "+s.error.message;}else{services=[...new Map((s.data||[]).map(x=>[x.name,x])).values()];$("serviceManager").innerHTML=services.map(x=>'<article class="bp-service-card"><strong>'+safe(x.name)+'</strong><form data-service-id="'+safe(x.id)+'"><label>Price (₦)<input name="price" type="number" min="0" step="50" value="'+Number(x.price)+'" required></label><button type="submit">Save price</button></form><small class="bp-price-sync">Current Supabase price: '+money(x.price)+'</small></article>').join("")||'<p class="bp-empty">No services configured.</p>';
   document.querySelectorAll("[data-service-id]").forEach(form=>form.addEventListener("submit",async ev=>{ev.preventDefault();const price=Number(new FormData(form).get("price"));const button=form.querySelector("button");if(!Number.isFinite(price)||price<0){toast("Enter a valid price.");return;}button.disabled=true;button.textContent="Saving…";const {data,error}=await db.from("services").update({price,updated_at:new Date().toISOString()}).eq("id",form.dataset.serviceId).select("id,name,price").single();if(error||!data){toast("Price update failed: "+(error?.message||"No updated service was returned."));button.disabled=false;button.textContent="Save price";return;}toast(data.name+" updated to "+money(data.price)+" in Supabase. Customer pages will refresh their prices automatically.");await load();}));
  }
  renderInsights();$("status").textContent="Business records are up to date · "+new Date().toLocaleTimeString("en-NG");
 }
 $("expenseForm").addEventListener("submit",async ev=>{ev.preventDefault();const {error}=await db.from("expenses").insert({description:$("description").value.trim(),amount:Number($("amount").value),expense_date:todayISO});if(error){toast("Expense could not be saved: "+error.message);return;}ev.target.reset();toast("Expense saved.");await load();});

 $("aiForm").addEventListener("submit",async ev=>{
  ev.preventDefault();
  const question=$("aiQuestion").value.trim();if(!question)return;
  const messages=$("aiMessages"),user=document.createElement("div");user.className="bp-ai-message bp-ai-user";user.textContent=question;messages.appendChild(user);
  $("aiQuestion").value="";$("aiSend").disabled=true;$("aiSend").textContent="Thinking…";
  const wait=document.createElement("div");wait.className="bp-ai-message bp-ai-reply";wait.textContent="Checking your business records…";messages.appendChild(wait);messages.scrollTop=messages.scrollHeight;
  try{
   const {data,error}=await db.functions.invoke("barberpro-ai-assistant",{body:{question}});
   if(error)throw error;
   wait.textContent=data?.answer||"I couldn't generate a response. Please try again.";
  }catch(err){wait.textContent=err?.message||"AI assistant is not configured yet. Add the OPENAI_API_KEY secret in Supabase to activate it.";}
  $("aiSend").disabled=false;$("aiSend").textContent="Ask AI";messages.scrollTop=messages.scrollHeight;
 });
 $("refresh").addEventListener("click",async()=>{await load();await loadNotifications();await loadNotificationPreferences();await loadDeliveryHistory();});
 await Promise.all([load(),loadNotifications(),loadNotificationPreferences(),loadDeliveryHistory(),refreshPushStatus()]);
 db.channel("barberpro-admin-live").on("postgres_changes",{event:"INSERT",schema:"public",table:"admin_notifications"},async payload=>{if(payload.new){notifications=[payload.new,...notifications.filter(n=>n.id!==payload.new.id)];renderNotifications();toast(payload.new.title+" — "+payload.new.message);ping();browserAlert(payload.new.title,payload.new.message);}}).subscribe();
 db.channel("barberpro-bookings-live").on("postgres_changes",{event:"INSERT",schema:"public",table:"appointments"},()=>load()).on("postgres_changes",{event:"UPDATE",schema:"public",table:"appointments"},()=>load()).subscribe();
 document.addEventListener("visibilitychange",()=>{if(!document.hidden){loadNotifications();load();}});
 // Realtime subscriptions keep records fresh; avoid repeating full dashboard queries on a timer.
})();