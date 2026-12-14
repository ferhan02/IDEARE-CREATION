// Derive provisional workshop records from the validated editor snapshot.
// All rows use server-generated IDs and the same atomic transaction as the revision.
export function detailStatements(db,v,items,templates,code,{num,requireValue,text}){
 const records={features:[],components:[],materials:[],findings:[],shared:[],links:[]};
 const finite=(x,d)=>typeof x==="number"&&Number.isFinite(x)?x:d;
 const count=(x,max,d=0)=>Math.max(0,Math.min(max,Math.trunc(finite(x,d))));
 const uidMap=new Map();
 for(const i of items){
  const c=i.config,t=templates.get(i.template),w=i.width,h=i.height,d=i.depth,th=i.thickness;
  if(typeof c.uid==="string"&&c.uid){requireValue(!uidMap.has(c.uid),"Duplicate cabinet ID.");uidMap.set(c.uid,i.uuid);}
  const effective=Math.max(100,h-(c.plinth?finite(c.plinthHeight,100):0));
  const component=(type,name,x,y,z,width,height,depth,thickness,adjustable,order,props)=>{
   records.components.push({item:i.uuid,uuid:crypto.randomUUID(),type,name,x,y,z,width:width===null?null:Math.max(0,width),height:height===null?null:Math.max(0,height),depth:depth===null?null:Math.max(0,depth),thickness,adjustable,order,props:JSON.stringify(props)});
  };
  const provisional={construction:"provisional"};
  for(const [k,p] of [["Left side",th,effective,d],["Right side",th,effective,d],["Top panel",w,th,d],["Bottom panel",w,th,d],["Back panel",w,effective,th]].entries())
   component("carcass_panel",p[0],0,0,0,p[1],p[2],p[3],th,0,k,provisional);
  const partitions=count(c.partitions,4),shelves=count(c.shelves,8),drawers=count(c.drawers,6);
  for(let j=0;j<partitions;j++)component("partition","Partition "+(j+1),(j+1)*w/(partitions+1)-w/2,0,0,th,effective-2*th,d-2*th,th,0,j,provisional);
  for(let bay=0;bay<=partitions;bay++){
   const n=count(c.bayShelves?.[bay],8,shelves);
   for(let j=0;j<n;j++){
    const y=n===shelves?finite(c.shelfPositions?.[j],(j+1)*(effective-2*th)/(n+1)):(j+1)*(effective-2*th)/(n+1);
    component("shelf","Shelf "+(j+1)+" Bay "+(bay+1),0,y,0,(w-(partitions+2)*th)/(partitions+1),th,d-2*th,th,1,j,{bay_index:bay,customizable:true});
   }
  }
  const front=c.front??"doors";
  if(front==="doors"){
   const n=Math.max(1,count(c.doorCount,4,2));
   for(let j=0;j<n;j++)component("door","Door "+(j+1),0,0,0,w/n,effective,20,20,1,j,{opening:c.opening??"swing",doorStyle:c.doorStyle??null,handle:c.handle??null});
  }
  for(let j=0;j<drawers;j++){
   const props={layout:c.drawerLayout??"equal",ratio:c.drawerRatios?.[j]??null};
   component("drawer_box","Drawer "+(j+1),0,0,0,w-2*th,null,d-2*th,th,1,j,props);
   if(front==="drawers")component("drawer_front","Drawer front "+(j+1),0,0,0,w,null,20,20,1,j,props);
  }
  for(const field of ["width","height","depth"]){
   const value=i[field],min=Number(t["min_"+field]),max=Number(t["max_"+field]);
   if(value<min||value>max)records.findings.push({item:i.uuid,code:"outside_suggested_"+field,message:field[0].toUpperCase()+field.slice(1)+" "+value+" mm is outside the suggested template band "+min+"–"+max+" mm. Staff measurement and construction review required.",details:JSON.stringify({entered:value,suggested_min:min,suggested_max:max})});
  }
  const m=c.material;
  if(m&&["topmix","dgtango"].includes(m.source)&&Number.isSafeInteger(Number(m.id))&&Number(m.id)>0)
   records.materials.push({item:i.uuid,source:m.source,id:Number(m.id),code:text(m.product_code,100),name:text(m.product_name,255),image:text(m.image,500)});
 }
 for(const f of v.s.features??[]){
  if(!["door","window","outlet","plumbing"].includes(f.type))continue;
  const wall=Math.max(0,Math.min(v.vertices.length-1,Math.trunc(finite(f.wallIndex,0))));
  const a=v.vertices[wall],b=v.vertices[(wall+1)%v.vertices.length];
  let offset=Math.max(.05,Math.min(.95,finite(f.offset,.5)));
  if(f.type==="door"&&f.leftMm!=null){
   const length=Math.hypot(b.x-a.x,b.z-a.z),left=num(f.leftMm,0,20000,"door left offset"),width=num(f.width,400,3000,"door frame width");
   num(f.height,1000,v.height,"door frame height");requireValue(length>=1&&left+width<=length+.5,"Door frame exceeds wall length.");offset=(left+width/2)/length;
  }
  records.features.push({uuid:crypto.randomUUID(),type:f.type,wall,x:a.x+(b.x-a.x)*offset,y:num(f.y??0,0,8000,"feature y"),z:a.z+(b.z-a.z)*offset,width:num(f.width??150,10,5000,"feature width"),height:num(f.height??100,10,5000,"feature height"),props:JSON.stringify(f)});
 }
 for(const s of v.s.shared??[]){
  if(!["worktop","plinth","backsplash"].includes(s.type))continue;
  const links=[...new Set((s.cabinetUids??[]).map(u=>uidMap.get(u)).filter(Boolean))];
  if(links.length<2)continue;
  const uuid=crypto.randomUUID();
  records.shared.push({uuid,type:s.type,name:s.type[0].toUpperCase()+s.type.slice(1)+" run",geometry:JSON.stringify({cabinetUids:s.cabinetUids??[]}),settings:JSON.stringify(s)});
  for(const item of links)records.links.push({uuid,item});
 }
 // Batch JSON rows instead of a separate D1 statement per component. Each JSON argument
 // remains comfortably under the per-row size limit; no interpolated user SQL.
 const statements=[],encoder=new TextEncoder();
 function add(rows,sql){
  let chunk=[],bytes=2;
  const flush=()=>{if(chunk.length){statements.push(db.prepare(sql).bind(JSON.stringify(chunk),code));chunk=[];bytes=2;}};
  for(const row of rows){const size=encoder.encode(JSON.stringify(row)).length+1;requireValue(size<500000,"Design detail too large.");if(bytes+size>500000)flush();chunk.push(row);bytes+=size;}
  flush();
 }
 const j=(...keys)=>keys.map(k=>"json_extract(j.value,'$."+k+"')").join(",");
 const itemJoin=" FROM json_each(?) j JOIN design_items i ON i.object_uuid=json_extract(j.value,'$.item') JOIN designs d ON d.id=i.design_id WHERE d.design_code=?";
 add(records.features,"INSERT INTO designer_room_features (room_id,feature_uuid,feature_type,wall_index,pos_x_mm,pos_y_mm,pos_z_mm,width_mm,height_mm,depth_mm,properties_json) SELECT r.id,"+j("uuid","type","wall","x","y","z","width","height")+",10,"+j("props")+" FROM json_each(?) j CROSS JOIN designer_rooms r JOIN designs d ON d.id=r.design_id WHERE d.design_code=?");
 add(records.components,"INSERT INTO designer_components (design_item_id,component_uuid,component_type,component_name,pos_x_mm,pos_y_mm,pos_z_mm,width_mm,height_mm,depth_mm,thickness_mm,is_adjustable,sort_order,properties_json) SELECT i.id,"+j("uuid","type","name","x","y","z","width","height","depth","thickness","adjustable","order","props")+itemJoin);
 add(records.materials,"INSERT INTO designer_material_selections (design_id,design_item_id,application,source_table,source_row_id,product_code_snapshot,product_name_snapshot,texture_path_snapshot) SELECT d.id,i.id,'door',"+j("source","id","code","name","image")+itemJoin);
 add(records.findings,"INSERT INTO designer_validation_findings (design_id,design_item_id,finding_code,severity,message,state,details_json) SELECT d.id,i.id,"+j("code")+",'review',"+j("message")+",'open',"+j("details")+itemJoin);
 add(records.shared,"INSERT INTO designer_shared_elements (design_id,room_id,element_uuid,element_type,name,geometry_json,settings_json) SELECT d.id,r.id,"+j("uuid","type","name","geometry","settings")+" FROM json_each(?) j CROSS JOIN designer_rooms r JOIN designs d ON d.id=r.design_id WHERE d.design_code=?");
 add(records.links,"INSERT INTO designer_shared_element_items (element_id,design_item_id) SELECT e.id,i.id FROM json_each(?) j JOIN designer_shared_elements e ON e.element_uuid=json_extract(j.value,'$.uuid') JOIN design_items i ON i.object_uuid=json_extract(j.value,'$.item') AND i.design_id=e.design_id JOIN designs d ON d.id=e.design_id WHERE d.design_code=?");
 return statements;
}
