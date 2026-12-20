import * as THREE from 'https://cdn.jsdelivr.net/npm/three@0.160.0/build/three.module.js';

const menuScreen = document.querySelector('#menuScreen');
const simScreen = document.querySelector('#simScreen');
const canvas = document.querySelector('#flightCanvas');
const atcText = document.querySelector('#atcText');

let altitude = 5000, heading = 90, speed = 180, passengers = 86;
let scene, camera, renderer, plane, clouds = [], rain = null;

function startScene(){
  scene = new THREE.Scene();
  scene.background = new THREE.Color(0x8fc6dc);
  scene.fog = new THREE.Fog(0x8fc6dc, 35, 150);
  camera = new THREE.PerspectiveCamera(55, canvas.clientWidth/canvas.clientHeight, 0.1, 300);
  camera.position.set(0, 4, 13);
  renderer = new THREE.WebGLRenderer({canvas, antialias:true});
  renderer.setPixelRatio(Math.min(devicePixelRatio,2));
  renderer.setSize(canvas.clientWidth,canvas.clientHeight,false);
  scene.add(new THREE.HemisphereLight(0xffffff,0x42677d,2));
  const sun = new THREE.DirectionalLight(0xffffff,2.2); sun.position.set(8,12,6); scene.add(sun);

  const ocean = new THREE.Mesh(new THREE.PlaneGeometry(300,300),new THREE.MeshStandardMaterial({color:0x237b9a,roughness:0.85}));
  ocean.rotation.x=-Math.PI/2; ocean.position.y=-3; scene.add(ocean);
  for(let i=0;i<18;i++){
    const island = new THREE.Mesh(new THREE.CircleGeometry(2+Math.random()*5,32),new THREE.MeshStandardMaterial({color:0x347b57}));
    island.rotation.x=-Math.PI/2; island.position.set((Math.random()-.5)*120,-2.85,(Math.random()-.5)*120); scene.add(island);
  }
  plane = new THREE.Group();
  const body = new THREE.Mesh(new THREE.CylinderGeometry(.22,.3,5,16),new THREE.MeshStandardMaterial({color:0xf4f7fa,metalness:.25,roughness:.4}));
  body.rotation.z=Math.PI/2; plane.add(body);
  const wing = new THREE.Mesh(new THREE.BoxGeometry(1.25,.09,8),new THREE.MeshStandardMaterial({color:0x1b4264,metalness:.2}));
  plane.add(wing);
  const tail = new THREE.Mesh(new THREE.BoxGeometry(.55,.08,2),new THREE.MeshStandardMaterial({color:0x1b4264}));tail.position.x=-2;plane.add(tail);
  const fin = new THREE.Mesh(new THREE.BoxGeometry(.8,.8,.09),new THREE.MeshStandardMaterial({color:0x1b4264}));fin.position.set(-2,.4,0);plane.add(fin);
  plane.position.set(0,1,0); scene.add(plane);

  for(let i=0;i<24;i++){
    const cloud = new THREE.Group();
    for(let j=0;j<5;j++){
      const puff = new THREE.Mesh(new THREE.SphereGeometry(.8+Math.random()*.7,12,10),new THREE.MeshStandardMaterial({color:0xffffff,transparent:true,opacity:.82}));
      puff.position.set((Math.random()-.5)*2,Math.random()*.5,(Math.random()-.5)*2);cloud.add(puff);
    }
    cloud.position.set((Math.random()-.5)*90,5+Math.random()*14,-15-Math.random()*100);scene.add(cloud);clouds.push(cloud);
  }
  animate();
}
function animate(){
  requestAnimationFrame(animate);
  if(!renderer || !scene) return;
  plane.rotation.z = THREE.MathUtils.lerp(plane.rotation.z, (heading-90)*Math.PI/180*.12, .04);
  clouds.forEach(c=>{c.position.z+=.025;if(c.position.z>18)c.position.z=-110;});
  renderer.render(scene,camera);
}
function resize(){
  if(!renderer)return;
  const w=canvas.clientWidth,h=canvas.clientHeight;
  camera.aspect=w/h;camera.updateProjectionMatrix();renderer.setSize(w,h,false);
}
function updateHud(){
  document.querySelector('#speed').textContent=speed;
  document.querySelector('#altitude').textContent=altitude.toLocaleString();
  document.querySelector('#heading').textContent=String(heading).padStart(3,'0');
  document.querySelector('#verticalSpeed').textContent='0';
}
function sayATC(message){
  atcText.textContent=message;
  if('speechSynthesis' in window){
    speechSynthesis.cancel();
    const utterance=new SpeechSynthesisUtterance(message);
    utterance.rate=.92;utterance.pitch=1; speechSynthesis.speak(utterance);
  }
}
function setWeather(type){
  if(!scene)return;
  const settings={
    clear:{sky:0x8fc6dc,fog:0x8fc6dc},
    cloudy:{sky:0x718b9a,fog:0x718b9a},
    rain:{sky:0x465b6b,fog:0x465b6b}
  }[type];
  scene.background.setHex(settings.sky);scene.fog.color.setHex(settings.fog);
  clouds.forEach(c=>c.visible=type!=='clear');
  sayATC(type==='rain'?'Weather update: rain conditions are active. Please remain on the training route.':`Weather update: ${type} conditions selected.`);
}
document.querySelector('#playBtn').addEventListener('click',()=>{
  menuScreen.classList.add('hidden');simScreen.classList.remove('hidden');
  if(!renderer)startScene();resize();sayATC('Welcome aboard SkyRoute. Training flight from Manila to Cebu is ready.');
});
document.querySelector('#menuBtn').addEventListener('click',()=>{simScreen.classList.add('hidden');menuScreen.classList.remove('hidden');});
document.querySelector('#backBtn').addEventListener('click',()=>{simScreen.classList.add('hidden');menuScreen.classList.remove('hidden');});
document.querySelector('#throttle').addEventListener('input',e=>{
  const value=Number(e.target.value);document.querySelector('#throttleValue').textContent=value+'%';speed=Math.round(80+value*2);updateHud();
});
document.querySelector('#weather').addEventListener('change',e=>setWeather(e.target.value));
document.querySelector('#climbBtn').addEventListener('click',()=>{altitude+=500;updateHud();sayATC(`Training update: altitude set to ${altitude.toLocaleString()} feet.`);});
document.querySelector('#descendBtn').addEventListener('click',()=>{altitude=Math.max(1000,altitude-500);updateHud();sayATC(`Training update: altitude set to ${altitude.toLocaleString()} feet.`);});
document.querySelector('#leftBtn').addEventListener('click',()=>{heading=(heading+350)%360;updateHud();});
document.querySelector('#rightBtn').addEventListener('click',()=>{heading=(heading+10)%360;updateHud();});
document.querySelector('#atcBtn').addEventListener('click',()=>sayATC('SkyRoute flight, continue on the Manila to Cebu training route. Maintain your selected altitude. This is a simulation message.'));
document.querySelector('#boardBtn').addEventListener('click',()=>{
  if(passengers>=120){sayATC('Boarding complete. All available passenger seats are occupied.');return;}
  passengers=Math.min(120,passengers+12);
  document.querySelector('#passengerCount').textContent=`${passengers} / 120`;
  sayATC(`Boarding update. ${passengers} passengers are now on board.`);
});
window.addEventListener('resize',resize);
updateHud();
