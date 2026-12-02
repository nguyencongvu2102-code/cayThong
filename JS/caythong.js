import * as THREE from 'three';
import { OrbitControls } from 'three/addons/controls/OrbitControls.js';
import { EffectComposer } from 'three/addons/postprocessing/EffectComposer.js';
import { RenderPass } from 'three/addons/postprocessing/RenderPass.js';
import { UnrealBloomPass } from 'three/addons/postprocessing/UnrealBloomPass.js';
import { OutputPass } from 'three/addons/postprocessing/OutputPass.js';

const scene = new THREE.Scene();
scene.background = new THREE.Color('#07152e');
scene.fog = new THREE.FogExp2('#102443', .018);
const camera = new THREE.PerspectiveCamera(42, innerWidth / innerHeight, .1, 160);
const renderer = new THREE.WebGLRenderer({ antialias: true, powerPreference: 'high-performance' });
renderer.setPixelRatio(Math.min(devicePixelRatio, 1.7));
renderer.setSize(innerWidth, innerHeight);
renderer.shadowMap.enabled = true;
renderer.shadowMap.type = THREE.PCFSoftShadowMap;
renderer.toneMapping = THREE.ACESFilmicToneMapping;
renderer.toneMappingExposure = 1.15;
document.getElementById('scene').appendChild(renderer.domElement);
const controls = new OrbitControls(camera, renderer.domElement);
controls.enableDamping = true;
controls.minDistance = 12;
controls.maxDistance = 35;
controls.maxPolarAngle = Math.PI / 2.05;
controls.minPolarAngle = .35;
controls.enablePan = false;
function reset() {
 camera.position.set(innerWidth < 650 ? 1 : 2, 7.1, innerWidth < 650 ? 28 : 21);
 controls.target.set(0, 4.3, 0); controls.update();
}
reset();
const composer = new EffectComposer(renderer);
composer.addPass(new RenderPass(scene, camera));
const bloom = new UnrealBloomPass(new THREE.Vector2(innerWidth, innerHeight), .16, .25, 1.8);
composer.addPass(bloom);
composer.addPass(new OutputPass());
scene.add(new THREE.HemisphereLight(0xa9c9ff, 0x33415a, 2.1));
const moonlight = new THREE.DirectionalLight(0xc3d5ff, 3);
moonlight.position.set(-8, 15, 7); moonlight.castShadow = true;
moonlight.shadow.mapSize.set(2048, 2048);
Object.assign(moonlight.shadow.camera, { left: -13, right: 13, top: 15, bottom: -12 });
moonlight.shadow.normalBias = .04;
scene.add(moonlight);
const warm = new THREE.PointLight(0xffb85a, 100, 16, 2); warm.position.set(0, 4, 4); scene.add(warm);
const snowMat = new THREE.MeshStandardMaterial({ color: '#f1f5ff', roughness: .87 });
const green = new THREE.MeshStandardMaterial({ color: '#145338', roughness: .85 });
const bark = new THREE.MeshStandardMaterial({ color: '#70432c', roughness: .95 });
const red = new THREE.MeshStandardMaterial({ color: '#bd1736', roughness: .35 });
const gold = new THREE.MeshStandardMaterial({ color: '#ffcd57', metalness: .65, roughness: .25 });
const black = new THREE.MeshStandardMaterial({ color: '#162032' });
const glow = new THREE.MeshStandardMaterial({ color: '#fff0ac', emissive: '#ffc14d', emissiveIntensity: 4 });
const sphere = new THREE.SphereGeometry(1, 20, 14);
function mesh(geometry, material, parent, x=0, y=0, z=0) {
 const m = new THREE.Mesh(geometry, material); m.position.set(x,y,z); m.castShadow = true; m.receiveShadow = true; parent.add(m); return m;
}
function ball(parent, material, x,y,z, sx,sy=sx,sz=sx) { const m=mesh(sphere,material,parent,x,y,z); m.scale.set(sx,sy,sz); return m; }
function box(parent, material,x,y,z,w,h,d) { return mesh(new THREE.BoxGeometry(w,h,d),material,parent,x,y,z); }
function rod(parent, material, a,b, radius=.035) {
 const start=new THREE.Vector3(...a), end=new THREE.Vector3(...b), delta=end.clone().sub(start);
 const m=mesh(new THREE.CylinderGeometry(radius,radius,delta.length(),8),material,parent);
 m.position.copy(start.add(end).multiplyScalar(.5)); m.quaternion.setFromUnitVectors(new THREE.Vector3(0,1,0),delta.normalize()); return m;
}
function tube(parent, points, material, radius=.025) {
 return mesh(new THREE.TubeGeometry(new THREE.CatmullRomCurve3(points), Math.max(32,points.length*3),radius,6,false),material,parent);
}
// Snow-covered stage and rolling drifts.
const ground=mesh(new THREE.CylinderGeometry(22,22,.5,96),snowMat,scene,0,-.3,0);
for(let i=0;i<35;i++) { const a=i*2.4, r=6+Math.random()*13; ball(scene,snowMat,Math.cos(a)*r,-.1,Math.sin(a)*r,2+Math.random()*2,.3+Math.random()*.5,1.8); }

function pine(parent,x,z,height=9, decorated=false) {
 const tree=new THREE.Group(); tree.position.set(x,0,z); parent.add(tree);
 mesh(new THREE.CylinderGeometry(.25,.4,height*.2,12),bark,tree,0,height*.1,0);
 const levels=decorated?8:5;
 for(let i=0;i<levels;i++) {
  const t=i/(levels-1), y=height*(.18+t*.68), r=height*(.32-t*.27);
  mesh(new THREE.ConeGeometry(r,height*.29,40),green,tree,0,y,0);
  // Soft rounded snowy pads resting on branch tips.
  const count=decorated?16:10;
  for(let j=0;j<count;j++) {
   const a=j/count*Math.PI*2+i*.45;
   ball(tree,snowMat,Math.cos(a)*r*.69,y-height*.065,Math.sin(a)*r*.69,r*.34,height*.027,r*.25);
  }
 }
 if(decorated) {
  const colors=['#e91e42','#ffbc36','#16cce2','#ac28e8'];
  const ornaments=colors.map(color=>new THREE.MeshStandardMaterial({color,metalness:.65,roughness:.17}));
  for(let i=0;i<66;i++) {
   const t=.05+(i/66)*.85, a=i*2.39996, r=height*(.32-t*.3)+.03, y=height*(.13+t*.8);
   const x=Math.cos(a)*r,z=Math.sin(a)*r;
   ball(tree,ornaments[i%4],x,y,z,.14+(1-t)*.10);
   mesh(new THREE.CylinderGeometry(.055,.055,.09,8),gold,tree,x,y+.23,z);
   rod(tree,gold,[x,y+.24,z],[x,y+.4,z],.008);
  }
  const wire=[];
  for(let i=0;i<=240;i++) {
   const t=i/240, a=t*Math.PI*2*5.3, r=height*(.325-t*.30);
   const p=new THREE.Vector3(Math.cos(a)*r,height*(.12+t*.79),Math.sin(a)*r); wire.push(p);
   if(i%3===0) ball(tree,glow,p.x,p.y,p.z,.045);
  }
  tube(tree,wire,glow,.018);
  const starShape=new THREE.Shape();
  for(let i=0;i<10;i++) { const a=Math.PI/2+i*Math.PI/5,r=i%2?.32:.72; const x=Math.cos(a)*r,y=Math.sin(a)*r; i?starShape.lineTo(x,y):starShape.moveTo(x,y); }
  starShape.closePath();
  const star=mesh(new THREE.ExtrudeGeometry(starShape,{depth:.16,bevelEnabled:true,bevelSize:.09,bevelThickness:.08,bevelSegments:2,steps:1}),new THREE.MeshStandardMaterial({color:'#ffdc64',metalness:.6,roughness:.22,emissive:'#ffb82d',emissiveIntensity:1.5}),tree,0,height*1.025,0);
  const light=new THREE.PointLight('#ffcc65',30,7);light.position.set(0,height,0);tree.add(light);
  return star;
 }
 return tree;
}
const topStar=pine(scene,0,0,9,true);
for(const [x,z,h] of [[-7,-4,7],[-10,-8,9],[-4,-10,6],[8,-9,8],[11,-4,6],[-8,3,4]]) pine(scene,x,z,h);

const giftMeshes=[];
function gift(x,z,size,color) {
 const g=new THREE.Group();g.position.set(x,0,z);g.rotation.y=Math.random()*.5-.25;scene.add(g);
 const mat=new THREE.MeshStandardMaterial({color,roughness:.35});
 box(g,mat,0,size/2,0,size,size,size);
 box(g,mat,0,size+.025,0,size*1.07,.13,size*1.07);
 box(g,gold,0,size/2,.005,size*.15,size+.16,size*1.08);
 box(g,gold,0,size+.1,0,size*1.08,.025,size*.15);
 for(const side of [-1,1]) { const bow=mesh(new THREE.TorusGeometry(size*.18,size*.035,8,24),gold,g,side*size*.16,size+.25,0);bow.rotation.y=.5*side;bow.rotation.z=side*.35; }
 ball(g,snowMat,-size*.2,size+.14,-size*.2,size*.38,.05,size*.25);
 g.traverse(child=>{if(child.isMesh)giftMeshes.push(child);});
}
gift(-1.8,2.4,1.15,'#cf1f3d');gift(-.7,3.1,.85,'#20775a');gift(1.25,2.4,1.0,'#c52348');gift(.3,2.25,.65,'#e8b859');gift(-2.55,1.6,.7,'#d793bd');
// Raycasting selects visible gifts; dragging the camera does not open the letter.
const letterDialog=document.getElementById('letter-dialog');
const raycaster=new THREE.Raycaster(), pointer=new THREE.Vector2();
const giftSet=new Set(giftMeshes);
function giftAt(event){
 const rect=renderer.domElement.getBoundingClientRect();
 pointer.set((event.clientX-rect.left)/rect.width*2-1,-(event.clientY-rect.top)/rect.height*2+1);
 scene.updateMatrixWorld(true);camera.updateMatrixWorld();
 raycaster.setFromCamera(pointer,camera);
 const hit=raycaster.intersectObjects(scene.children,true).find(hit=>hit.object.isMesh);
 return hit && giftSet.has(hit.object);
}
let pointerStart=null;
renderer.domElement.addEventListener('pointerdown',event=>{
 if(event.isPrimary&&event.button===0)pointerStart={x:event.clientX,y:event.clientY,id:event.pointerId};
 else pointerStart=null;
});
renderer.domElement.addEventListener('pointermove',event=>{
 renderer.domElement.style.cursor=giftAt(event)?'pointer':'grab';
});
renderer.domElement.addEventListener('pointerup',event=>{
 const start=pointerStart;pointerStart=null;
 if(!start||start.id!==event.pointerId||Math.hypot(event.clientX-start.x,event.clientY-start.y)>8)return;
 if(giftAt(event)&&!letterDialog.open)letterDialog.show();
});
renderer.domElement.addEventListener('pointercancel',()=>{pointerStart=null;});
letterDialog.querySelector('.letter-close').addEventListener('click',()=>letterDialog.close());
letterDialog.addEventListener('click',event=>{if(event.target===letterDialog){const r=letterDialog.getBoundingClientRect();if(event.clientX<r.left||event.clientX>r.right||event.clientY<r.top||event.clientY>r.bottom)letterDialog.close();}});
letterDialog.addEventListener('close',()=>renderer.domElement.focus());
window.addEventListener('keydown',event=>{if(event.key==='Escape'&&letterDialog.open)letterDialog.close();});
renderer.domElement.tabIndex=0;
renderer.domElement.setAttribute('aria-label','Cảnh Giáng sinh. Bấm hộp quà để mở thư; nhấn Enter để mở bằng bàn phím.');
renderer.domElement.addEventListener('keydown',event=>{if(event.key==='Enter'&&!letterDialog.open){event.preventDefault();letterDialog.show();}});
// A smiling snowman in knitted red winter clothes.
const snowman=new THREE.Group();snowman.position.set(3.4,0,2.5);snowman.rotation.y=-.18;scene.add(snowman);
ball(snowman,snowMat,0,.85,0,.9,1,.8);ball(snowman,snowMat,0,1.8,0,.66);ball(snowman,snowMat,0,2.62,0,.59);
for(const x of [-.2,.2])ball(snowman,black,x,2.75,.53,.065);
const carrot=mesh(new THREE.ConeGeometry(.1,.45,16),new THREE.MeshStandardMaterial({color:'#f6872d'}),snowman,0,2.56,.74);carrot.rotation.x=Math.PI/2;
for(let i=0;i<7;i++){const a=Math.PI*.15+i/6*Math.PI*.7;ball(snowman,black,Math.cos(a)*.27,2.5-Math.sin(a)*.16,.53,.025);}
for(let i=0;i<3;i++)ball(snowman,bark,0,1.7-i*.35,.67,.07);
mesh(new THREE.TorusGeometry(.54,.13,12,40),red,snowman,0,2.2,0).rotation.x=Math.PI/2;
box(snowman,red,.25,1.75,.66,.23,.85,.12);
ball(snowman,red,0,3.08,0,.6,.36,.58);
mesh(new THREE.TorusGeometry(.55,.09,10,40),snowMat,snowman,0,2.98,0).rotation.x=Math.PI/2;
ball(snowman,snowMat,.32,3.42,0,.17);
for(const s of [-1,1]) { rod(snowman,bark,[s*.55,1.8,0],[s*1.2,2.3,.1],.05);rod(snowman,bark,[s*1.05,2.18,.1],[s*1.2,2.6,.1],.035);rod(snowman,bark,[s*1.05,2.18,.1],[s*1.5,2.24,.1],.035); }

function reindeer(parent, x,y,z, scale=1) {
 const g=new THREE.Group();parent.add(g);g.position.set(x,y,z);g.scale.setScalar(scale);
 const fur=new THREE.MeshStandardMaterial({color:'#b78558',roughness:.9});
 const cream=new THREE.MeshStandardMaterial({color:'#efd0a1',roughness:.9});
 ball(g,fur,0,.72,0,.48,.63,.38);ball(g,cream,0,.66,.29,.34,.42,.13);
 ball(g,fur,0,1.48,0,.48,.43,.4);ball(g,cream,0,1.35,.34,.32,.22,.16);ball(g,red,0,1.46,.48,.13);
 for(const s of [-1,1]) {
  ball(g,fur,s*.49,1.57,0,.22,.13,.1);ball(g,cream,s*.49,1.57,.065,.14,.08,.04);
  ball(g,black,s*.19,1.58,.36,.045);
  ball(g,fur,s*.3,.15,.27,.21,.21,.3);
  // Front legs rest beside the belly, separate from the seated back feet.
  const frontLeg=ball(g,fur,s*.43,.72,.29,.15,.36,.16);
  frontLeg.rotation.z=s*.25;
  ball(g,fur,s*.35,.43,.4,.17,.18,.18);
  ball(g,bark,s*.35,.38,.49,.145,.09,.09);
  rod(g,bark,[s*.27,1.76,0],[s*.36,2.35,0],.055);
  rod(g,bark,[s*.34,2.13,0],[s*.62,2.34,0],.045);
  rod(g,bark,[s*.36,2.28,0],[s*.2,2.48,0],.04);
 }
 mesh(new THREE.TorusGeometry(.35,.09,10,32),red,g,0,1.13,0).rotation.x=Math.PI/2;
 box(g,red,-.15,.87,.39,.17,.45,.08);ball(g,gold,.12,1.02,.4,.09);
 return g;
}
reindeer(scene,-3.5,0,2.8,1.15);
// Warm wooden cabin behind the tree.
const cabin=new THREE.Group();cabin.position.set(6,0,-5);cabin.rotation.y=-.25;scene.add(cabin);
const wood=new THREE.MeshStandardMaterial({color:'#69402e',roughness:.9});
box(cabin,wood,0,1.7,0,3.6,3.4,3.3);
for(let i=0;i<9;i++)box(cabin,bark,0,.3+i*.36,1.68,3.7,.09,.12);
for(const s of [-1,1]) { const roof=box(cabin,bark,s*.98,3.8,0,2.5,.22,4.1);roof.rotation.z=-s*.65;const cap=box(cabin,snowMat,s*.98,3.98,0,2.55,.22,4.2);cap.rotation.z=-s*.65; }
box(cabin,bark,0,1,1.75,.9,2,.12);
for(const x of [-1.1,1.1]) {
 box(cabin,glow,x,1.95,1.7,.65,1.05,.08);
 box(cabin,wood,x,1.95,1.77,.06,1.08,.08);box(cabin,wood,x,1.95,1.77,.68,.06,.08);
 const l=new THREE.PointLight('#ffa644',10,6);l.position.set(x,2,2);cabin.add(l);
}
for(let i=0;i<20;i++)ball(cabin,glow,-2+i*4/19,3.5-Math.abs(-2+i*4/19)*.15,2.08,.055);
// Lantern with glowing glass.
const lantern=new THREE.Group();lantern.position.set(2.1,0,3.6);scene.add(lantern);
box(lantern,bark,0,.12,0,.65,.15,.65);box(lantern,gold,0,.96,0,.7,.12,.7);
for(const x of [-.27,.27])for(const z of [-.27,.27])rod(lantern,bark,[x,.18,z],[x,.95,z],.035);
ball(lantern,glow,0,.55,0,.12,.28,.12);ball(lantern,snowMat,0,1.05,0,.4,.1,.4);
mesh(new THREE.TorusGeometry(.17,.035,8,24),bark,lantern,0,1.22,0);
const lamp=new THREE.PointLight('#ffb43f',15,5);lamp.position.set(2.1,.7,3.6);scene.add(lamp);
// Moon and tiny distant stars.
const moonMaterial = new THREE.MeshBasicMaterial({
 color: new THREE.Color('#fff0ce').multiplyScalar(3), toneMapped: false
});
ball(scene,moonMaterial,9,13,-18,2.05);
// Camera-facing, transparent halo keeps the glow local to the moon.
const haloCanvas = document.createElement('canvas');
haloCanvas.width = haloCanvas.height = 256;
const haloContext = haloCanvas.getContext('2d');
const haloGradient = haloContext.createRadialGradient(128,128,0,128,128,128);
haloGradient.addColorStop(0,'rgba(255,240,200,0.5)');
haloGradient.addColorStop(.36,'rgba(255,229,175,0.3)');
haloGradient.addColorStop(.55,'rgba(255,220,150,0.12)');
haloGradient.addColorStop(1,'rgba(255,220,150,0)');
haloContext.fillStyle = haloGradient;
haloContext.fillRect(0,0,256,256);
const moonHalo = new THREE.Sprite(new THREE.SpriteMaterial({
 map: new THREE.CanvasTexture(haloCanvas), color: '#ffe9bd',
 transparent: true, blending: THREE.AdditiveBlending,
 depthWrite: false, toneMapped: false
}));
moonHalo.position.set(9,13,-18);
moonHalo.scale.set(11,11,1);
scene.add(moonHalo);
const starPositions=new Float32Array(600*3);
for(let i=0;i<600;i++){starPositions[i*3]=(Math.random()-.5)*110;starPositions[i*3+1]=8+Math.random()*40;starPositions[i*3+2]=-25-Math.random()*40;}
const starGeo=new THREE.BufferGeometry();starGeo.setAttribute('position',new THREE.BufferAttribute(starPositions,3));
scene.add(new THREE.Points(starGeo,new THREE.PointsMaterial({color:'#dbeaff',size:.065,sizeAttenuation:true})));
// Sculpted sleigh, Ngọc Y and airborne reindeer. Forward is negative X.
const flight=new THREE.Group();scene.add(flight);
const velvet=new THREE.MeshStandardMaterial({color:'#c8102e',roughness:.3,metalness:.15});
const trim=new THREE.MeshStandardMaterial({color:'#ffd15a',metalness:.75,roughness:.22,emissive:'#d58a12',emissiveIntensity:.25});
const skin=new THREE.MeshStandardMaterial({color:'#ffd0ac',roughness:.7});
const furWhite=new THREE.MeshStandardMaterial({color:'#fff4df',roughness:1});
const hoof=new THREE.MeshStandardMaterial({color:'#49291b',roughness:.65});
const tan=new THREE.MeshStandardMaterial({color:'#bd7f43',roughness:.8});
const cream=new THREE.MeshStandardMaterial({color:'#f6d5a2',roughness:.9});
const V=(x,y,z)=>new THREE.Vector3(x,y,z);
const sleigh=new THREE.Group();flight.add(sleigh);
const profile=new THREE.Shape();
profile.moveTo(-1.35,.05);profile.bezierCurveTo(-1.8,.2,-1.85,1,-1.58,1.12);
profile.bezierCurveTo(-1.22,1.3,-1.05,.64,-.65,.52);
profile.bezierCurveTo(.25,.2,.65,1,1.42,.92);
profile.lineTo(1.22,.1);profile.bezierCurveTo(.8,-.4,-.9,-.35,-1.35,.05);
const shell=mesh(new THREE.ExtrudeGeometry(profile,{depth:.9,bevelEnabled:true,bevelThickness:.07,bevelSize:.07,bevelSegments:3,steps:1}),velvet,sleigh,0,0,-.45);
for(const z of [-.52,.52]) {
 tube(sleigh,[V(-1.66,.93,z),V(-1.55,1.12,z),V(-1.36,.93,z),V(-1.05,.58,z),V(-.45,.4,z),V(.3,.52,z),V(.85,.88,z),V(1.45,.92,z)],trim,.065);
 tube(sleigh,[V(-1.85,-.25,z),V(-1.95,-.5,z),V(-1.55,-.65,z),V(.8,-.65,z),V(1.5,-.5,z),V(1.58,-.23,z),V(1.38,-.19,z)],trim,.055);
 for(const x of [-.8,.8])rod(sleigh,trim,[x,-.22,z],[x,-.62,z],.045);
 for(let i=0;i<8;i++)ball(sleigh,glow,-1.35+i*.36,-.59,z,.027);
 // Snowflake ornament on both side panels.
 for(let i=0;i<6;i++) {
  const a=i*Math.PI/3,cx=.58,cy=.28,r=.2;
  rod(sleigh,furWhite,[cx,cy,z*1.04],[cx+Math.cos(a)*r,cy+Math.sin(a)*r,z*1.04],.014);
 }
}
box(sleigh,velvet,.25,.35,0,1.1,.25,.75);
// Gift boxes rising behind Ngọc Y.
for(let i=0;i<3;i++) {
 const x=.7+i*.24,z=(i%2-.5)*.48,y=.95+i*.12;
 const m=i===1?green:velvet;box(sleigh,m,x,y,z,.43,.48,.4);
 box(sleigh,trim,x,y,z,.07,.5,.42);box(sleigh,trim,x,y+.25,z,.45,.035,.07);
 for(const s of [-1,1]) {const bow=mesh(new THREE.TorusGeometry(.08,.018,6,16),trim,sleigh,x+s*.07,y+.31,z);bow.rotation.y=s*.5;}
}
// Ngọc Y faces forward toward the reindeer and holds both reins.
const ngocY=new THREE.Group();ngocY.position.set(-.2,.56,0);sleigh.add(ngocY);
ball(ngocY,velvet,0,.45,0,.46,.56,.38);
ball(ngocY,black,-.36,.02,.21,.3,.15,.14);ball(ngocY,black,-.36,.02,-.21,.3,.15,.14);
const belt=mesh(new THREE.CylinderGeometry(.465,.465,.13,28),black,ngocY,0,.3,0);belt.scale.z=.83;
box(ngocY,trim,-.05,.3,.39,.19,.17,.045);
const ngocYHead=new THREE.Group();ngocYHead.rotation.y=-Math.PI/2;ngocY.add(ngocYHead);
ball(ngocYHead,skin,-.06,1.1,0,.34,.36,.31);
ball(ngocYHead,furWhite,-.11,.89,.2,.33,.3,.2);
for(let i=0;i<9;i++){const a=i/8*Math.PI;ball(ngocYHead,furWhite,-.1+Math.cos(a)*.26,.98-Math.sin(a)*.18,.28,.095,.14,.07);}
for(const x of [-.22,.09])ball(ngocYHead,black,x,1.17,.285,.026);
ball(ngocYHead,skin,-.08,1.09,.36,.09,.065,.065);
for(const s of [-1,1])ball(ngocYHead,furWhite,-.08+s*.11,1.02,.34,.14,.055,.055);
const blush=new THREE.MeshStandardMaterial({color:'#ee8a80'});
ball(ngocYHead,blush,-.29,1.08,.21,.065,.04,.03);ball(ngocYHead,blush,.19,1.08,.23,.06,.04,.03);
// Curved floppy hat with a white brim and pompom.
const hatPoints=[V(-.06,1.35,0),V(-.02,1.62,0),V(.17,1.82,0),V(.42,1.71,0)];
for(let i=0;i<hatPoints.length;i++)ball(ngocYHead,velvet,hatPoints[i].x,hatPoints[i].y,0,.31-i*.065,.22-i*.035,.29-i*.06);
const brim=mesh(new THREE.TorusGeometry(.31,.075,10,32),furWhite,ngocY,-.06,1.37,0);brim.rotation.x=Math.PI/2;
ball(ngocYHead,furWhite,.46,1.68,0,.105);
for(const side of [-1,1]) {
 const z=side*.26;
 rod(ngocY,velvet,[-.1,.68,side*.31],[-.38,.53,z],.13);
 rod(ngocY,velvet,[-.38,.53,z],[-.57,.76,z],.12);
 ball(ngocY,furWhite,-.57,.76,z,.125);
 ball(ngocY,velvet,-.65,.76,z,.13,.1,.11);
}
// Independent reindeer models with horizontal bodies, bent legs and branched antlers.
const flyingDeer=[];
for(let i=0;i<3;i++) {
 const deer=new THREE.Group();deer.position.set(-3.1-i*1.75,.65+i*.38,0);flight.add(deer);
 ball(deer,tan,0,0,0,.57,.3,.23);ball(deer,cream,-.1,-.12,.02,.36,.18,.22);
 const neck=ball(deer,tan,-.43,.34,0,.19,.47,.19);neck.rotation.z=-.35;
 ball(deer,tan,-.61,.72,0,.25,.24,.2);ball(deer,cream,-.83,.66,.035,.23,.14,.16);
 const noseMat=i===2?new THREE.MeshStandardMaterial({color:'#ff392b',emissive:'#ff2514',emissiveIntensity:3}):hoof;
 ball(deer,noseMat,-1.01,.72,.035,.07);
 for(const s of [-1,1]) {
  ball(deer,tan,-.43,.82,s*.24,.19,.075,.12);ball(deer,cream,-.47,.835,s*.26,.13,.035,.08);
  ball(deer,black,-.72,.79,s*.165,.027);
  tube(deer,[V(-.47,.9,s*.1),V(-.4,1.15,s*.12),V(-.55,1.36,s*.16),V(-.8,1.4,s*.18)],bark,.045);
  rod(deer,bark,[-.51,1.3,s*.15],[-.44,1.55,s*.18],.035);
  rod(deer,bark,[-.66,1.39,s*.17],[-.71,1.58,s*.2],.035);
  rod(deer,bark,[-.4,1.16,s*.12],[-.18,1.35,s*.15],.035);
 }
 ball(deer,cream,.57,.12,0,.19,.08,.12).rotation.z=.5;
 const legs=[];
 for(const z of [-.17,.17])for(const front of [true,false]) {
  const limb=new THREE.Group();limb.position.set(front?-.34:.35,-.13,z);deer.add(limb);
  const knee=front?[-.3,-.13,0]:[.24,-.28,0],foot=front?[-.18,-.47,0]:[.58,-.5,0];
  rod(limb,tan,[0,0,0],knee,.065);rod(limb,tan,knee,foot,.05);ball(limb,hoof,...foot,.075,.1,.065);legs.push(limb);
 }
 const collar=mesh(new THREE.TorusGeometry(.205,.045,8,24),velvet,deer,-.46,.36,0);collar.rotation.z=-.35;collar.rotation.x=.3;
 for(const z of [-.24,.24]){rod(deer,velvet,[.13,-.26,z],[.13,.28,z],.04);ball(deer,trim,-.43,.33,z,.05);}
 flyingDeer.push({deer,legs});
}
for(const z of [-.26,.26])tube(flight,[V(-.85,1.32,z),V(-1.7,1.05,z),V(-3.5,.97,z),V(-5.2,1.35,z),V(-7,1.7,z)],trim,.018);
const trailPositions=new Float32Array(180*3),trailSeeds=[];
for(let i=0;i<180;i++)trailSeeds.push({x:Math.random()*5,y:(Math.random()-.5),z:(Math.random()-.5)});
const trailGeo=new THREE.BufferGeometry();trailGeo.setAttribute('position',new THREE.BufferAttribute(trailPositions,3));
const trail=new THREE.Points(trailGeo,new THREE.PointsMaterial({color:'#ffd875',size:.045,transparent:true,opacity:.8,blending:THREE.AdditiveBlending,depthWrite:false}));flight.add(trail);
flight.scale.setScalar(.85);

const snowCount=1100, snowPositions=new Float32Array(snowCount*3),speeds=new Float32Array(snowCount);
for(let i=0;i<snowCount;i++){snowPositions[i*3]=(Math.random()-.5)*40;snowPositions[i*3+1]=Math.random()*23;snowPositions[i*3+2]=(Math.random()-.5)*35;speeds[i]=.4+Math.random()*.9;}
const snowGeometry=new THREE.BufferGeometry();snowGeometry.setAttribute('position',new THREE.BufferAttribute(snowPositions,3));
const flakeCanvas=document.createElement('canvas');flakeCanvas.width=32;flakeCanvas.height=32;
const c=flakeCanvas.getContext('2d'),gradient=c.createRadialGradient(16,16,0,16,16,16);gradient.addColorStop(0,'#fff');gradient.addColorStop(.3,'#ffffffdd');gradient.addColorStop(1,'#ffffff00');c.fillStyle=gradient;c.fillRect(0,0,32,32);
scene.add(new THREE.Points(snowGeometry,new THREE.PointsMaterial({map:new THREE.CanvasTexture(flakeCanvas),size:.13,transparent:true,opacity:.8,depthWrite:false,color:'#eaf2ff'})));
let paused=matchMedia('(prefers-reduced-motion: reduce)').matches;
let last=0,elapsed=0;
function animate(now){
 requestAnimationFrame(animate);
 const dt=Math.min((now-last)/1000,.05);last=now;
 if(!paused){
  elapsed+=dt;
  for(let i=0;i<snowCount;i++){snowPositions[i*3+1]-=dt*speeds[i];snowPositions[i*3]+=Math.sin(elapsed*.3+i)*dt*.12;if(snowPositions[i*3+1]<0)snowPositions[i*3+1]=23;}
  snowGeometry.attributes.position.needsUpdate=true;
  topStar.rotation.y=Math.sin(elapsed*.5)*.2;
 }
 flight.position.set(10-(elapsed*.85)%36,10.6+Math.sin(elapsed*.8)*.2,-5);
 flight.rotation.z=-.06+Math.sin(elapsed*.5)*.025;
 for(const [i,entry] of flyingDeer.entries()){entry.deer.rotation.z=Math.sin(elapsed*3+i)*.045;entry.legs.forEach((leg,j)=>leg.rotation.z=Math.sin(elapsed*4+i+j*1.7)*.23);}
 trailSeeds.forEach((p,i)=>{const t=(p.x+elapsed*.7)%5;trailPositions[i*3]=1.5+t;trailPositions[i*3+1]=-.5+p.y*t*.3+Math.sin(elapsed+i)*.05;trailPositions[i*3+2]=p.z*t*.25;});trailGeo.attributes.position.needsUpdate=true;
 controls.update();composer.render();
}
window.addEventListener('resize',()=>{camera.aspect=innerWidth/innerHeight;camera.updateProjectionMatrix();renderer.setSize(innerWidth,innerHeight);composer.setSize(innerWidth,innerHeight);});
document.getElementById('loading').remove();
requestAnimationFrame(animate);


