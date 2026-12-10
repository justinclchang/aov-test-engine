import * as THREE from 'three';
import { OrbitControls } from 'three/addons/controls/OrbitControls.js';
import { GLTFLoader } from 'three/addons/loaders/GLTFLoader.js';
import { RoomEnvironment } from 'three/addons/environments/RoomEnvironment.js';

const $=s=>document.querySelector(s), host=$('#view');
const isMobile=matchMedia('(pointer:coarse)').matches;
const renderer=new THREE.WebGLRenderer({antialias:true,alpha:false,powerPreference:'high-performance'});
renderer.setPixelRatio(Math.min(devicePixelRatio,isMobile?1.5:2));
renderer.setSize(host.clientWidth,host.clientHeight);renderer.outputColorSpace=THREE.SRGBColorSpace;
renderer.toneMapping=THREE.ACESFilmicToneMapping;renderer.toneMappingExposure=1;
renderer.shadowMap.enabled=true;renderer.shadowMap.type=THREE.PCFSoftShadowMap;host.appendChild(renderer.domElement);
const scene=new THREE.Scene();scene.background=new THREE.Color('#10151b');
const camera=new THREE.PerspectiveCamera(34,host.clientWidth/host.clientHeight,.01,1000);camera.position.set(3.4,2.3,4.5);
const controls=new OrbitControls(camera,renderer.domElement);controls.enableDamping=true;controls.dampingFactor=.075;controls.enablePan=true;controls.minDistance=.35;controls.maxDistance=30;controls.target.set(0,1,0);controls.screenSpacePanning=true;
const pmrem=new THREE.PMREMGenerator(renderer);const envTex=pmrem.fromScene(new RoomEnvironment(),.04).texture;scene.environment=envTex;scene.environmentIntensity=.85;
const hemi=new THREE.HemisphereLight(0xc9d8e5,0x242a31,1.05);scene.add(hemi);
const key=new THREE.DirectionalLight(0xfff1df,3);key.position.set(4,7,5);key.castShadow=true;key.shadow.mapSize.set(isMobile?1024:2048,isMobile?1024:2048);key.shadow.camera.left=-5;key.shadow.camera.right=5;key.shadow.camera.top=7;key.shadow.camera.bottom=-3;key.shadow.bias=-.00015;scene.add(key);
const fill=new THREE.DirectionalLight(0x9dbbd5,1);fill.position.set(-5,3,-3);scene.add(fill);
const rim=new THREE.DirectionalLight(0xd5e6f3,2);rim.position.set(0,5,-5);scene.add(rim);
const floor=new THREE.Mesh(new THREE.PlaneGeometry(100,100),new THREE.MeshStandardMaterial({color:0x171d23,roughness:.84,metalness:.08}));floor.rotation.x=-Math.PI/2;floor.position.y=-.015;floor.receiveShadow=true;scene.add(floor);
const grid=new THREE.GridHelper(10,50,0x52616c,0x29333b);grid.position.y=.002;grid.visible=false;scene.add(grid);
const axes=new THREE.AxesHelper(1);axes.visible=false;scene.add(axes);
let current=null,mixer=null,clips=[],activeAction=null,skeletonHelpers=[],modelHeight=1,baseScale=1,wireOriginal=new Map(),lastFrame=0;
const loader=new GLTFLoader();const clock=new THREE.Clock();
function status(s){$('#status').textContent=s}
function clearModel(){if(current){scene.remove(current);current.traverse(o=>{if(o.geometry)o.geometry.dispose();});}skeletonHelpers.forEach(h=>{scene.remove(h);h.dispose?.()});skeletonHelpers=[];if(mixer)mixer.stopAllAction();mixer=null;clips=[];activeAction=null;current=null;wireOriginal.clear();$('#clip').innerHTML='<option value="-1">選擇動畫片段</option>';$('#mat').innerHTML='<option value="">選擇材質</option>';}
function fitModel(root){root.updateMatrixWorld(true);const b=new THREE.Box3().setFromObject(root),size=b.getSize(new THREE.Vector3()),center=b.getCenter(new THREE.Vector3());modelHeight=Math.max(size.y,.001);root.position.sub(center);root.position.y+=modelHeight/2;controls.target.set(0,modelHeight/2,0);const d=Math.max(size.x,size.y,size.z);camera.position.set(d*1.85,d*1.05,d*2.45);camera.near=Math.max(d/1500,.001);camera.far=d*100;camera.updateProjectionMatrix();controls.update();}
function fillMaterials(){const map=new Map();current?.traverse(o=>{if(o.isMesh)(Array.isArray(o.material)?o.material:[o.material]).forEach(m=>map.set(m.uuid,m));});$('#mat').innerHTML='<option value="">選擇材質</option>';let i=0;for(const [id,m] of map){const op=document.createElement('option');op.value=id;op.textContent=m.name||`Material ${++i}`;$('#mat').appendChild(op)}}
function selectedMaterial(){let result=null,id=$('#mat').value;current?.traverse(o=>{if(o.isMesh)(Array.isArray(o.material)?o.material:[o.material]).forEach(m=>{if(m.uuid===id)result=m})});return result}
function loadFile(file){if(!file)return;const url=URL.createObjectURL(file);status('正在載入模型…\n'+file.name);loader.load(url,g=>{clearModel();current=g.scene;scene.add(current);let meshCount=0,skinCount=0,vertCount=0;current.traverse(o=>{if(o.isMesh){meshCount++;vertCount+=o.geometry?.attributes?.position?.count||0;o.castShadow=true;o.receiveShadow=true;const ms=Array.isArray(o.material)?o.material:[o.material];ms.forEach(m=>{if(m.wireframe!==undefined)wireOriginal.set(m.uuid,m.wireframe)})}if(o.isSkinnedMesh&&o.skeleton){skinCount++;const h=new THREE.SkeletonHelper(o);h.visible=$('#bones').checked;scene.add(h);skeletonHelpers.push(h)}});clips=g.animations||[];mixer=clips.length?new THREE.AnimationMixer(current):null;clips.forEach((c,i)=>{const op=document.createElement('option');op.value=i;op.textContent=c.name||`Animation ${i+1}`;$('#clip').appendChild(op)});fitModel(current);fillMaterials();$('#scale').value=1;$('#scalev').textContent='1.00×';status(`載入完成：${file.name}\nMesh：${meshCount}\nSkinned Mesh：${skinCount}\n頂點數：${vertCount.toLocaleString()}\n動畫片段：${clips.length}\n模型高度：${modelHeight.toFixed(3)} GLB 單位\n\n${skinCount?'已偵測到蒙皮骨架。':'未偵測到 Skinned Mesh：目前模型仍是硬殼組件，尚不能進行真實關節變形測試。'}`);URL.revokeObjectURL(url)},undefined,e=>{status('載入失敗：'+(e?.message||'未知錯誤')+'\n請確認檔案為有效 GLB。');URL.revokeObjectURL(url)});}
$('#load').addEventListener('click',()=>$('#file').click());$('#file').addEventListener('change',e=>{const f=e.target.files?.[0];if(f)loadFile(f);e.target.value=''});
$('#exposure').oninput=e=>{renderer.toneMappingExposure=+e.target.value;$('#expv').textContent=(+e.target.value).toFixed(2)};
$('#env').oninput=e=>{scene.environmentIntensity=+e.target.value;$('#envv').textContent=(+e.target.value).toFixed(2)};
$('#key').oninput=e=>{key.intensity=+e.target.value;$('#keyv').textContent=(+e.target.value).toFixed(1)};
$('#environment').onchange=e=>{const v=e.target.value;scene.background=new THREE.Color(v==='neutral'?'#777b80':v==='dramatic'?'#05080d':'#10151b');key.intensity=v==='dramatic'?4.5:3;rim.intensity=v==='dramatic'?3.5:2;fill.intensity=v==='neutral'?1.6:1};
$('#ground').onchange=e=>floor.visible=e.target.checked;$('#grid').onchange=e=>grid.visible=e.target.checked;$('#axes').onchange=e=>axes.visible=e.target.checked;
$('#wire').onchange=e=>current?.traverse(o=>{if(o.isMesh)(Array.isArray(o.material)?o.material:[o.material]).forEach(m=>{if('wireframe'in m)m.wireframe=e.target.checked})});
$('#bones').onchange=e=>skeletonHelpers.forEach(h=>h.visible=e.target.checked);
$('#frame').onclick=()=>{if(current)fitModel(current)};$('#reset').onclick=()=>{if(current)fitModel(current);else{camera.position.set(3.4,2.3,4.5);controls.target.set(0,1,0);controls.update()}};
$('#scale').oninput=e=>{if(current)current.scale.setScalar(+e.target.value);$('#scalev').textContent=(+e.target.value).toFixed(2)+'×'};
$('#clip').onchange=e=>{if(!mixer)return;if(activeAction)activeAction.stop();const i=+e.target.value;if(i>=0){activeAction=mixer.clipAction(clips[i]);activeAction.reset().play()}};
$('#play').onclick=()=>{if(activeAction)activeAction.paused=false};$('#stop').onclick=()=>{if(activeAction)activeAction.paused=true};$('#speed').oninput=e=>{if(mixer)mixer.timeScale=+e.target.value;$('#speedv').textContent=(+e.target.value).toFixed(2)+'×'};
$('#mat').onchange=()=>{const m=selectedMaterial();if(m&&'metalness'in m){$('#metal').value=m.metalness;$('#rough').value=m.roughness;$('#metalv').textContent=m.metalness.toFixed(2);$('#roughv').textContent=m.roughness.toFixed(2)}else{$('#metalv').textContent='N/A';$('#roughv').textContent='N/A'}};
$('#metal').oninput=e=>{const m=selectedMaterial();if(m&&'metalness'in m){m.metalness=+e.target.value;m.needsUpdate=true;$('#metalv').textContent=(+e.target.value).toFixed(2)}};$('#rough').oninput=e=>{const m=selectedMaterial();if(m&&'roughness'in m){m.roughness=+e.target.value;m.needsUpdate=true;$('#roughv').textContent=(+e.target.value).toFixed(2)}};
function setView(kind){if(!current)return;const d=Math.max(modelHeight,1)*2.8,y=modelHeight/2;const positions={front:[0,y,d],side:[d,y,0],back:[0,y,-d],threeq:[d*.72,y,d*.72]};const p=positions[kind];camera.position.set(...p);controls.target.set(0,y,0);controls.update()}
document.querySelectorAll('[data-view]').forEach(b=>b.addEventListener('click',()=>setView(b.dataset.view)));
function resize(){const w=host.clientWidth,h=host.clientHeight;if(!w||!h)return;camera.aspect=w/h;camera.updateProjectionMatrix();renderer.setPixelRatio(Math.min(devicePixelRatio,isMobile?1.5:2));renderer.setSize(w,h,false)}
const ro=new ResizeObserver(resize);ro.observe(host);document.addEventListener('visibilitychange',()=>{if(!document.hidden)clock.getDelta()});
function animate(t){requestAnimationFrame(animate);if(document.hidden)return;const dt=Math.min(clock.getDelta(),.05);if(mixer)mixer.update(dt);controls.update();renderer.render(scene,camera)}requestAnimationFrame(animate);
