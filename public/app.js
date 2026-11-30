const blank=()=>({id:null,name:'',url:'',description:'',steps:[]});
Vue.createApp({
  data(){return{projects:[],draft:blank(),search:'',message:'',failed:false,busy:false};},
  computed:{filtered(){const q=this.search.toLowerCase();return this.projects.filter(p=>(p.name+' '+p.url).toLowerCase().includes(q));}},
  methods:{
    async request(url,options={}){const r=await fetch(url,{...options,headers:{'Content-Type':'application/json'}});if(!r.ok){let e;try{e=await r.json();}catch{}throw Error(e?.error||'HTTP '+r.status);}return r.json();},
    notify(message,failed=false){this.message=message;this.failed=failed;},
    async load(){try{this.projects=await this.request('/api/projects');}catch(e){this.notify(e.message,true);}},
    create(){this.draft=blank();},
    edit(p){this.draft=JSON.parse(JSON.stringify(p));},
    duplicate(p){this.edit(p);this.draft.id=null;this.draft.name+=' (สำเนา)';},
    async save(){this.busy=true;try{const id=this.draft.id;const p=await this.request('/api/projects'+(id?'/'+id:''),{method:id?'PUT':'POST',body:JSON.stringify(this.draft)});this.edit(p);await this.load();this.notify('บันทึกโปรเจกต์สำเร็จ');}catch(e){this.notify(e.message,true);}finally{this.busy=false;}},
    async remove(p){if(!confirm('ลบโปรเจกต์ '+p.name+' ?'))return;try{await this.request('/api/projects/'+p.id,{method:'DELETE'});if(this.draft.id===p.id)this.create();await this.load();this.notify('ลบโปรเจกต์แล้ว');}catch(e){this.notify(e.message,true);}}
  },mounted(){this.load();}
}).mount('#app');
