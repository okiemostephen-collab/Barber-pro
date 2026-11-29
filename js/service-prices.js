/* BarberPro live service prices — Supabase is the single source of truth. */
(()=>{
 if(!window.supabase?.createClient)return;
 const db=window.supabase.createClient("https://plokfuphzuyqtlbkjchp.supabase.co","sb_publishable_0uV82cRokH-vR61SZWBE1g_ykq8iBCH");
 const money=value=>"₦"+Number(value).toLocaleString("en-NG");
 function render(rows){
  const map=new Map((rows||[]).map(row=>[row.name,Number(row.price)]));
  document.querySelectorAll(".gallery-card").forEach(card=>{
   const name=card.querySelector("h3")?.textContent?.trim(),el=card.querySelector(".style-price");
   if(!el)return;
   if(map.has(name)&&Number.isFinite(map.get(name)))el.textContent=money(map.get(name));
   else if(el.textContent!="Inspiration style")el.textContent="Price unavailable";
  });
 }
 async function load(){
  const {data,error}=await db.from("services").select("id,name,price,updated_at").order("updated_at",{ascending:false});
  if(error){console.warn("Live haircut prices unavailable:",error.message);document.querySelectorAll(".gallery-card .style-price").forEach(el=>{if(el.textContent!=="Inspiration style")el.textContent="Price unavailable";});return;}
  render(data);
 }
 load();
 db.channel("barberpro-gallery-prices").on("postgres_changes",{event:"*",schema:"public",table:"services"},load).subscribe();
})();