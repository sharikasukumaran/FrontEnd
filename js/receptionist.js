document.addEventListener("DOMContentLoaded",()=>{
  const user=CME.requireRole("RECEPTIONIST");if(!user)return;CME.setShell();
  const patients=()=>CME.read(CME.KEYS.patients), appointments=()=>CME.read(CME.KEYS.appointments);
  function refreshPatients(){const select=CME.el("appointmentPatient");select.innerHTML='<option value="">Select patient</option>'+patients().map(p=>`<option value="${p.id}">${CME.escapeHTML(p.name)} — ${p.mmrId}</option>`).join("")}
  function render(){
    const ps=patients(),as=appointments();CME.el("patientCount").textContent=ps.length;CME.el("appointmentCount").textContent=as.length;CME.el("checkedInCount").textContent=as.filter(a=>a.status==="CHECKED_IN").length;refreshPatients();
    const rows=CME.el("appointmentRows");if(!as.length){rows.innerHTML='<tr><td colspan="6" class="empty">No appointments yet.</td></tr>';return}
    rows.innerHTML=as.slice().reverse().map(a=>{const p=ps.find(x=>x.id===a.patientId)||{};let action="";
      if(a.status==="BOOKED")action=`<button class="action-btn" data-action="checkin" data-id="${a.id}">Check in</button><button class="action-btn" data-action="cancel" data-id="${a.id}">Cancel</button>`;
      if(a.status==="COMPLETED")action=`<button class="action-btn" data-action="bill" data-id="${a.id}">Print bill</button>`;
      if(a.status==="CHECKED_IN"||a.status==="IN_PROGRESS")action='<span class="muted">With doctor / waiting</span>';
      return `<tr><td><b>${a.token||"—"}</b></td><td><b>${CME.escapeHTML(p.name||"Unknown")}</b><br><small>${p.mmrId||"—"}</small></td><td>Dr. ${CME.escapeHTML(a.doctor)}</td><td>${CME.formatDate(a.date)}<br>${a.time}</td><td>${CME.statusBadge(a.status)}</td><td>${action}</td></tr>`}).join("");
  }
  CME.el("patientForm").addEventListener("submit",e=>{
    e.preventDefault();const f=e.currentTarget;CME.clearErrors(f);let ok=true;const name=CME.el("patientName").value.trim(),age=CME.el("patientAge").value,gender=CME.el("patientGender").value,phone=CME.el("patientPhone").value.trim();
    if(!CME.validName(name)){CME.error(f,"patientName","Enter a valid name (at least 2 characters).");ok=false}
    if(age===""||Number(age)<0||Number(age)>120||!Number.isInteger(Number(age))){CME.error(f,"patientAge","Enter an age between 0 and 120.");ok=false}
    if(!gender){CME.error(f,"patientGender","Select gender.");ok=false}
    if(!CME.validPhone(phone)){CME.error(f,"patientPhone","Enter a valid 10-digit Indian mobile number.");ok=false}
    if(!ok)return;
    const ps=patients();if(ps.some(p=>p.phone===phone)){CME.error(f,"patientPhone","A patient with this phone number already exists.");return}
    const next=(ps.length+1).toString().padStart(8,"0");ps.push({id:crypto.randomUUID(),mmrId:"MMR"+next,name,age:Number(age),gender,phone,address:CME.el("patientAddress").value.trim(),createdAt:new Date().toISOString()});CME.write(CME.KEYS.patients,ps);f.reset();render();CME.toast("Patient registered successfully.");
  });
  CME.el("appointmentDate").min=CME.today();
  CME.el("appointmentForm").addEventListener("submit",e=>{
    e.preventDefault();const f=e.currentTarget;CME.clearErrors(f);let ok=true;const patientId=CME.el("appointmentPatient").value,doctor=CME.el("appointmentDoctor").value,date=CME.el("appointmentDate").value,time=CME.el("appointmentTime").value;
    if(!patientId){CME.error(f,"appointmentPatient","Select a patient.");ok=false}
    if(!doctor){CME.error(f,"appointmentDoctor","Select a doctor.");ok=false}
    if(!date||date<CME.today()){CME.error(f,"appointmentDate","Choose today or a future date.");ok=false}
    if(!time){CME.error(f,"appointmentTime","Select appointment time.");ok=false}
    if(!ok)return;
    const as=appointments();as.push({id:crypto.randomUUID(),patientId,doctor,date,time,status:"BOOKED",receptionistId:user.username,createdAt:new Date().toISOString(),consultationFee:500});CME.write(CME.KEYS.appointments,as);f.reset();CME.el("appointmentDate").min=CME.today();render();CME.toast("Appointment booked.");
  });
  CME.el("appointmentRows").addEventListener("click",e=>{
    const btn=e.target.closest("button[data-action]");if(!btn)return;const as=appointments(),a=as.find(x=>x.id===btn.dataset.id);if(!a)return;
    if(btn.dataset.action==="checkin"){const checked=as.filter(x=>x.date===a.date&&x.status==="CHECKED_IN").length+1;a.status="CHECKED_IN";a.token="T"+String(checked).padStart(3,"0");CME.write(CME.KEYS.appointments,as);render();CME.toast(`Patient checked in. Token ${a.token} generated.`)}
    if(btn.dataset.action==="cancel"){if(!confirm("Cancel this appointment?"))return;a.status="CANCELLED";CME.write(CME.KEYS.appointments,as);render();CME.toast("Appointment cancelled.")}
    if(btn.dataset.action==="bill")printBill(a);
  });
  function printBill(a){const p=patients().find(x=>x.id===a.patientId);if(!p)return;const w=window.open("","_blank","width=650,height=700");if(!w){CME.toast("Allow pop-ups to print the bill.");return}w.document.write(`<!DOCTYPE html><html><head><title>Consultation Bill</title><style>body{font:14px Arial;padding:35px;color:#233}h1{color:#167f78}hr{border:0;border-top:1px solid #ddd;margin:20px 0}.line{display:flex;justify-content:space-between;padding:9px 0}</style></head><body><h1>CME Clinical Care</h1><h2>Doctor Consultation Bill</h2><hr><p><b>Bill date:</b> ${new Date().toLocaleDateString("en-IN")}</p><p><b>Patient:</b> ${CME.escapeHTML(p.name)}</p><p><b>MMR ID:</b> ${p.mmrId}</p><p><b>Appointment date:</b> ${CME.formatDate(a.date)}</p><p><b>Doctor:</b> Dr. ${CME.escapeHTML(a.doctor)}</p><hr><div class="line"><span>Consultation fee</span><b>₹${a.consultationFee||500}</b></div><div class="line"><b>Total</b><b>₹${a.consultationFee||500}</b></div><hr><p>Thank you.</p><script>window.onload=()=>window.print()<\/script></body></html>`);w.document.close()}
  CME.el("refreshReception").addEventListener("click",render);render();
});
