const blank=()=>({id:null,name:'',url:'',description:'',steps:[],elements:[],authMode:'none',navigationMode:'direct'});
Vue.createApp({
  data(){return{runNoticeHidden:false,recordNoticeHidden:false,obsOpen:false,obs:{password:''},obsBusy:false,obsMessage:'',obsFailed:false,obsShowPassword:false,validationBusy:false,validationReport:null,validationSnapshot:'',validationError:'',generatorOpen:false,generatorBusy:false,instruction:'',generated:null,generatorError:'',generatorSnapshot:'',libraryOpen:false,librarySearch:'',elementActions:['click','type','scroll','select','waitElement','uploadFile'],elementTypes:['Button','Input','Textarea','Dropdown','Link','Container','Other'],aiOpen:false,ai:{apiKey:''},aiBusy:false,aiMessage:'',aiFailed:false,aiShowKey:false,projects:[],draft:blank(),search:'',message:'',failed:false,busy:false,pendingPick:null,run:{status:'idle'},actions:{navigate:'เปิดเว็บไซต์',click:'คลิก',type:'พิมพ์ข้อความ',scroll:'เลื่อนไปยังองค์ประกอบ',select:'เลือก Dropdown',press:'กดปุ่ม',wait:'หยุดรอ',manualPause:'หยุดรอผู้ใช้ (Manual Pause)',waitUrl:'รอ URL',waitElement:'รอองค์ประกอบ',uploadFile:'แนบไฟล์อัตโนมัติ'}};},
  computed:{filtered(){const q=this.search.toLowerCase();return this.projects.filter(p=>(p.name+' '+p.url).toLowerCase().includes(q));},browserBusy(){return ['running','paused','finished','auth-opening','auth-ready','picker-opening','picker-ready'].includes(this.run.status);},runNoticeKey(){return JSON.stringify([this.run.status,this.run.step||0,this.run.total||0,this.run.error||null,this.run.requestId||null,this.run.recordingError||null]);},recordNoticeKey(){return JSON.stringify([this.run.recording,this.run.scene,this.run.outputPath,this.run.recordingError]);}},
  watch:{runNoticeKey:{immediate:true,handler(key,previous){clearTimeout(this.runNoticeTimer);this.runNoticeDeadline=0;this.runNoticeHidden=false;
    const status=this.run.status;
    if(status==='idle'||this.browserBusy||this.run.error||this.run.recordingError||status==='failed')return;
    // A completed run returned on page load is historical, not a new notification.
    if(['stopped','completed'].includes(status)&&(!previous||JSON.parse(previous)[0]==='idle')){this.dismissRunNotice();return;}
    this.runNoticeDeadline=Date.now()+8000;
    this.runNoticeTimer=setTimeout(()=>this.dismissRunNotice(),8000);
  }},recordNoticeKey(){this.recordNoticeHidden=false;},aiMessage(value){clearTimeout(this.aiNoticeTimer);if(value&&!this.aiFailed)this.aiNoticeTimer=setTimeout(()=>{this.aiMessage='';},8000);},obsMessage(value){clearTimeout(this.obsNoticeTimer);if(value&&!this.obsFailed)this.obsNoticeTimer=setTimeout(()=>{this.obsMessage='';},8000);}},
  methods:{
    openAbout(event){
      if(this.busy||this.pendingPick||this.browserBusy||this.aiBusy||this.obsBusy||this.generatorBusy||this.validationBusy){event.preventDefault();this.notify('กรุณาดำเนินงานปัจจุบันให้เสร็จหรือปิด Demo ก่อนเปิด About',true);return;}
      const saved=this.projects.find(p=>p.id===this.draft.id);
      const original={...blank(),...(saved||{})};
      if(JSON.stringify(this.draft)!==JSON.stringify(original)&&!confirm('โปรเจกต์มีข้อมูลที่ยังไม่ได้บันทึก หากเปิด About ข้อมูลที่ยังไม่ได้บันทึกอาจสูญหาย ต้องการเปิดต่อหรือไม่?'))event.preventDefault();
    },
    async openOBS(){this.obsOpen=true;this.obsBusy=true;this.obsMessage='';try{this.obs={...await this.request('/api/obs/settings'),password:'',clearPassword:false};}catch(e){this.obsMessage=e.message;this.obsFailed=true;}finally{this.obsBusy=false;}},
    async saveOBS(){this.obsBusy=true;this.obsMessage='';try{this.obs={...await this.request('/api/obs/settings',{method:'PUT',body:JSON.stringify(this.obs)}),password:'',clearPassword:false};this.obsMessage='บันทึกการตั้งค่า OBS แล้ว';this.obsFailed=false;}catch(e){this.obsMessage=e.message;this.obsFailed=true;}finally{this.obsBusy=false;}},
    async testOBS(){this.obsBusy=true;this.obsMessage='';try{const r=await this.request('/api/obs/test',{method:'POST',body:JSON.stringify(this.obs)});this.obsMessage='เชื่อมต่อสำเร็จ · OBS '+r.version+' · WebSocket '+r.webSocketVersion+' · Scene: '+r.scene+(r.recording?' · กำลังบันทึกอยู่':' · พร้อมบันทึก');this.obsFailed=false;}catch(e){this.obsMessage=e.message;this.obsFailed=true;}finally{this.obsBusy=false;}},
    closeOBS(){this.obs.password='';this.obsOpen=false;this.obsShowPassword=false;},
    async validateDraft(){
      if(this.validationBusy)return null;
      const draft=this.draft,snapshot=JSON.stringify(draft);
      this.validationBusy=true;this.validationReport=null;this.validationError='';
      try{
        const report=await this.request('/api/validate',{method:'POST',body:snapshot});
        if(this.draft!==draft||JSON.stringify(this.draft)!==snapshot){this.validationError='ข้อมูลเปลี่ยนระหว่างตรวจสอบ กรุณาตรวจสอบใหม่';return null;}
        this.validationReport=report;this.validationSnapshot=snapshot;return report;
      }catch(e){this.validationError=e.message;return null;}
      finally{this.validationBusy=false;}
    },
    async exportJSON(kind){
      if(this.busy)return;
      if(!confirm('ไฟล์ JSON อาจมี URL, Selector และข้อความที่ใช้สาธิต โปรดตรวจสอบข้อมูลลับก่อนแชร์ ต้องการส่งออกฉบับร่างปัจจุบันหรือไม่?'))return;
      this.busy=true;
      try{
        const data=await this.request('/api/transfer',{method:'POST',body:JSON.stringify({kind,direction:'export',payload:kind==='project'?this.draft:{steps:this.draft.steps},url:this.draft.url})});
        const blob=new Blob([JSON.stringify(data,null,2)],{type:'application/json'});
        const href=URL.createObjectURL(blob),a=document.createElement('a');
        a.href=href;a.download=(this.draft.name||'studio').replace(/[<>:"/\\|?*]/g,'-')+'-'+kind+'.json';document.body.append(a);a.click();a.remove();setTimeout(()=>URL.revokeObjectURL(href),1000);
        this.notify('ส่งออก JSON สำเร็จ');
      }catch(e){this.notify(e.message,true);}finally{this.busy=false;}
    },
    async importJSON(kind,event){
      const file=event.target.files?.[0];event.target.value='';
      if(!file||this.busy)return;
      if(file.size>240*1024){this.notify('ไฟล์ JSON ใหญ่เกิน 240 KB',true);return;}
      const draft=this.draft;this.busy=true;
      try{
        let payload;try{payload=JSON.parse((await file.text()).replace(/^\uFEFF/,''));}catch{throw Error('ไฟล์ไม่ใช่ JSON ที่ถูกต้อง');}
        const result=await this.request('/api/transfer',{method:'POST',body:JSON.stringify({kind,direction:'import',payload,url:draft.url})});
        if(this.draft!==draft)return;
        if(kind==='project'){
          if(!confirm('นำเข้าโปรเจกต์ '+result.name+' ('+result.steps.length+' ขั้นตอน, '+result.elements.length+' องค์ประกอบ) เป็นฉบับร่างใหม่? การแก้ไขฉบับร่างปัจจุบันที่ยังไม่บันทึกจะหายไป'))return;
          this.create();this.draft={...blank(),...result};this.libraryOpen=!!result.elements.length;
          this.notify('นำเข้าโปรเจกต์แล้ว กรุณาตรวจสอบและบันทึกเป็นโปรเจกต์ใหม่');
        }else{
          if(!confirm('นำเข้า '+result.steps.length+' ขั้นตอน แทนที่ Scenario ฉบับร่างเดิม?'))return;
          this.draft.steps=result.steps;this.generated=null;
          this.notify('นำเข้า Scenario แล้ว กรุณาตรวจสอบและบันทึกโปรเจกต์');
        }
      }catch(e){this.notify(e.message,true);}finally{this.busy=false;}
    },
    recommendedActions(type){return ({Input:['click','type','waitElement'],Textarea:['click','type','waitElement'],Dropdown:['click','select','waitElement'],Button:['click','waitElement'],Link:['click','waitElement'],Container:['scroll','waitElement'],Other:['click']})[type]||['click'];},
    recommendElementActions(e){e.actions=[...new Set([...e.actions,...this.recommendedActions(e.type)])];},
    generatorContext(){return JSON.stringify({url:this.draft.url,elements:this.draft.elements,instruction:this.instruction});},
    async generateAI(){
      if(this.generatorBusy||!this.instruction.trim()||!this.draft.url)return;
      if(!confirm('ส่งคำสั่ง ชื่อและรายละเอียดองค์ประกอบ และ URL โปรเจกต์ไปยัง AI Provider ที่ตั้งค่าไว้? ห้ามใส่รหัสผ่าน OTP หรือข้อมูลลับ'))return;
      const draft=this.draft, snapshot=this.generatorContext();
      this.generatorBusy=true;this.generated=null;this.generatorError='';
      try{
        const result=await this.request('/api/ai/generate',{method:'POST',body:snapshot});
        if(this.draft===draft&&this.generatorContext()===snapshot){this.generated=result;this.generatorSnapshot=snapshot;}
      }catch(e){if(this.draft===draft)this.generatorError=e.message;}
      finally{this.generatorBusy=false;}
    },
    applyGenerated(replace){
      if(!this.generated?.steps?.length||this.generatorContext()!==this.generatorSnapshot){this.generatorError='ข้อมูลโปรเจกต์หรือคำสั่งเปลี่ยน กรุณาสร้างใหม่';return;}
      if(replace&&this.draft.steps.length&&!confirm('แทนที่ขั้นตอนสาธิตเดิมทั้งหมด?'))return;
      const steps=JSON.parse(JSON.stringify(this.generated.steps));
      if(!replace&&this.draft.steps.length+steps.length>200){this.generatorError='จำนวนขั้นตอนรวมเกิน 200';return;}
      this.draft.steps=replace?steps:[...this.draft.steps,...steps];this.generated=null;
      this.notify('นำขั้นตอน AI เข้า Scenario แล้ว กรุณาตรวจสอบและบันทึกโปรเจกต์');
    },
    resetGenerator(){this.generated=null;this.instruction='';this.generatorError='';this.generatorSnapshot='';},
    addElement(){this.draft.elements.push({id:crypto.randomUUID(),name:'',selector:'',fallbacks:[],type:'Button',description:'',module:'',actions:['click']});},
    useElement(s,id){const e=this.draft.elements.find(e=>e.id===id&&e.actions.includes(s.action));if(e){s.selector=e.selector;s.fallbacks=[...(e.fallbacks||[])];}},
    setFallbacks(target,value){target.fallbacks=value.split('\n').map(s=>s.trim()).filter(Boolean);},
    saveElementFromStep(s){
      const existing=this.draft.elements.find(e=>e.selector===s.selector&&JSON.stringify(e.fallbacks||[])===JSON.stringify(s.fallbacks||[]));
      const id=existing?.id||crypto.randomUUID();
      if(existing){if(!existing.actions.includes(s.action))existing.actions.push(s.action);}
      else this.draft.elements.push({id,name:'องค์ประกอบขั้นตอน '+(this.draft.steps.indexOf(s)+1)+' — '+this.actions[s.action],selector:s.selector,fallbacks:[...(s.fallbacks||[])],type:s.action==='type'?'Input':s.action==='select'?'Dropdown':'Other',description:'',module:'',actions:[s.action]});
      this.librarySearch='';this.libraryOpen=true;
      this.notify('เพิ่มองค์ประกอบในคลังแล้ว กำลังบันทึก...');
      this.$nextTick(()=>document.getElementById('element-'+id)?.scrollIntoView({behavior:'smooth',block:'center'}));
      if(this.draft.id)this.saveLibrary();else this.notify('กรุณาบันทึกโปรเจกต์ใหม่เพื่อเก็บองค์ประกอบ');
    },
    async saveLibrary(){
      if(!this.draft.id){await this.save();return;}
      if(this.busy||this.pendingPick)return;
      const draft=this.draft;this.busy=true;
      try{
        const p=await this.request('/api/projects/'+draft.id+'/elements',{method:'PUT',body:JSON.stringify({elements:draft.elements,url:draft.url})});
        await this.load();
        if(this.draft===draft)this.notify('บันทึกคลังสำเร็จ ('+p.elements.length+' รายการ)');
      }catch(e){this.notify(e.message,true);}finally{this.busy=false;}
    },
    async openAI(){this.aiOpen=true;this.aiMessage='';try{this.ai={...await this.request('/api/ai/settings'),apiKey:'',clearKey:false};}catch(e){this.aiMessage=e.message;this.aiFailed=true;}},
    async saveAI(){this.aiBusy=true;this.aiMessage='';try{this.ai={...await this.request('/api/ai/settings',{method:'PUT',body:JSON.stringify(this.ai)}),apiKey:'',clearKey:false};this.aiMessage='บันทึกการตั้งค่าแล้ว';this.aiFailed=false;}catch(e){this.aiMessage=e.message;this.aiFailed=true;}finally{this.aiBusy=false;}},
    async testAI(){this.aiBusy=true;this.aiMessage='';try{const r=await this.request('/api/ai/test',{method:'POST',body:JSON.stringify(this.ai)});this.aiMessage='เชื่อมต่อสำเร็จ · '+r.model+' · '+(r.elapsedMs/1000).toFixed(2)+' วินาที';this.aiFailed=false;}catch(e){this.aiMessage=e.message;this.aiFailed=true;}finally{this.aiBusy=false;}},
    closeAI(){this.ai.apiKey='';this.aiOpen=false;this.aiShowKey=false;},
    async resumeRun(){try{this.run=await this.request('/api/run/resume',{method:'POST',body:'{}'});}catch(e){this.notify(e.message,true);}},
    async prepareLogin(){if(!this.draft.url)return;try{this.run=await this.request('/api/auth/prepare',{method:'POST',body:JSON.stringify({url:this.draft.url})});}catch(e){this.notify(e.message,true);}},
    addStep(){this.draft.steps.push({action:'click',selector:'',value:'',ms:1000});},
    moveStep(i,d){const j=i+d;if(j<0||j>=this.draft.steps.length)return;const [s]=this.draft.steps.splice(i,1);this.draft.steps.splice(j,0,s);},
    async pick(s){if(this.browserBusy||this.pendingPick)return;const requestId=crypto.randomUUID();const draft=this.draft;this.pendingPick={requestId,draft,s};try{this.run=await this.request('/api/picker',{method:'POST',body:JSON.stringify({url:this.draft.url,requestId})});}catch(e){this.pendingPick=null;this.notify(e.message,true);}},
    async refreshRun(){try{this.run=await this.request('/api/run');if(this.runNoticeDeadline&&Date.now()>=this.runNoticeDeadline)this.dismissRunNotice();const p=this.pendingPick;if(p&&p.requestId===this.run.requestId&&!['picker-opening','picker-ready'].includes(this.run.status)){if(this.run.status==='picker-selected'&&this.draft===p.draft&&(this.draft.steps.includes(p.s)||this.draft.elements.includes(p.s))){p.s.selector=this.run.selector;p.s.fallbacks=[];this.notify('เลือกองค์ประกอบสำเร็จ โปรดบันทึกโปรเจกต์');}this.pendingPick=null;}}catch{}},
    async startRun(record=false){if(!this.draft.id||this.validationBusy)return;const report=await this.validateDraft();if(!report?.ok){this.notify('กรุณาตรวจสอบผล Validation ก่อน Run Demo',true);return;}if(!confirm((report.counts.warning?'มีคำเตือน '+report.counts.warning+' รายการ โปรดตรวจสอบรายงานก่อนดำเนินการ\n':'')+(record?'ยืนยันว่า OBS เปิดอยู่ เลือก Scene / Capture Source และปิดเสียงที่ไม่ต้องการแล้ว การบันทึกอาจติดข้อมูลบนหน้าจอจริง\n':'')+(this.draft.authMode==='manual'?'ยืนยันว่าเตรียม Login Session แล้ว และพร้อมเริ่มสาธิต? ขั้นตอนอาจส่งข้อมูลไปยังเว็บไซต์จริง':'บันทึกโปรเจกต์และเริ่มสาธิต? ขั้นตอนอาจส่งข้อมูลไปยังเว็บไซต์จริง')))return;await this.save();if(this.failed)return;try{this.run=await this.request('/api/run',{method:'POST',body:JSON.stringify({id:this.draft.id,record})});}catch(e){this.notify(e.message,true);}},
    async stopRun(){try{await this.request('/api/run/stop',{method:'POST',body:'{}'});await this.refreshRun();}catch(e){this.notify(e.message,true);}},
    async request(url,options={}){const r=await fetch(url,{...options,headers:{'Content-Type':'application/json'}});if(!r.ok){let e;try{e=await r.json();}catch{}throw Error(e?.error||'HTTP '+r.status);}return r.json();},
    notify(message,failed=false){clearTimeout(this.messageTimer);this.message=message;this.failed=failed;if(!failed)this.messageTimer=setTimeout(()=>this.dismissMessage(),8000);},
    dismissMessage(){clearTimeout(this.messageTimer);this.message='';},
    dismissRunNotice(){if(this.browserBusy)return;clearTimeout(this.runNoticeTimer);this.runNoticeDeadline=0;this.runNoticeHidden=true;},
    async load(){try{this.projects=await this.request('/api/projects');}catch(e){this.notify(e.message,true);}},
    rememberProject(id){try{if(id)sessionStorage.setItem('studio.activeProject',id);else sessionStorage.removeItem('studio.activeProject');}catch{}},
    create(){this.draft=blank();this.librarySearch='';this.resetGenerator();this.rememberProject(null);},
    edit(p){this.draft={...blank(),...JSON.parse(JSON.stringify(p))};this.librarySearch='';this.resetGenerator();this.rememberProject(p.id);},
    duplicate(p){this.edit(p);this.draft.id=null;this.rememberProject(null);this.draft.name+=' (สำเนา)';},
    async save(){this.busy=true;try{const id=this.draft.id;const p=await this.request('/api/projects'+(id?'/'+id:''),{method:id?'PUT':'POST',body:JSON.stringify(this.draft)});this.edit(p);await this.load();this.notify('บันทึกโปรเจกต์สำเร็จ');}catch(e){this.notify(e.message,true);}finally{this.busy=false;}},
    async remove(p){if(!confirm('ลบโปรเจกต์ '+p.name+' ?'))return;try{await this.request('/api/projects/'+p.id,{method:'DELETE'});if(this.draft.id===p.id)this.create();await this.load();this.notify('ลบโปรเจกต์แล้ว');}catch(e){this.notify(e.message,true);}}
  },async mounted(){await this.load();let id;try{id=sessionStorage.getItem('studio.activeProject');}catch{}const p=this.projects.find(p=>p.id===id);if(p&&!this.draft.id&&!this.draft.name){this.edit(p);this.libraryOpen=!!p.elements?.length;}this.refreshRun();this.poll=setInterval(()=>this.refreshRun(),1000);},beforeUnmount(){clearInterval(this.poll);clearTimeout(this.messageTimer);clearTimeout(this.runNoticeTimer);clearTimeout(this.aiNoticeTimer);clearTimeout(this.obsNoticeTimer);}
}).mount('#app');
