const reduced=matchMedia('(prefers-reduced-motion: reduce)');
const blocks=document.querySelectorAll('.section-head,.feature,.studio-grid,.faq,.download');
if('IntersectionObserver'in window){const observer=new IntersectionObserver(entries=>{for(const e of entries)if(e.isIntersecting){e.target.classList.add('visible');observer.unobserve(e.target)}},{threshold:.1});blocks.forEach(el=>{el.classList.add('reveal');observer.observe(el)});}
const stage=document.getElementById('product-stage');
let enabled=true;
async function init(){
 if(!enabled)return;
 const THREE=await import('./vendor/three.module.min.js');
 const renderer=new THREE.WebGLRenderer({antialias:true,alpha:true});renderer.setPixelRatio(Math.min(devicePixelRatio,1.7));renderer.outputColorSpace=THREE.SRGBColorSpace;
 const mount=document.getElementById('three-phone');mount.appendChild(renderer.domElement);
 const scene=new THREE.Scene(),camera=new THREE.PerspectiveCamera(32,1,.1,100);camera.position.z=8.8;
 const group=new THREE.Group();scene.add(group);
 function shape(w,h,r){const s=new THREE.Shape(),x=-w/2,y=-h/2;s.moveTo(x+r,y);s.lineTo(x+w-r,y);s.quadraticCurveTo(x+w,y,x+w,y+r);s.lineTo(x+w,y+h-r);s.quadraticCurveTo(x+w,y+h,x+w-r,y+h);s.lineTo(x+r,y+h);s.quadraticCurveTo(x,y+h,x,y+h-r);s.lineTo(x,y+r);s.quadraticCurveTo(x,y,x+r,y);return s;}
 const bodyGeo=new THREE.ExtrudeGeometry(shape(2.08,4.42,.23),{depth:.13,bevelEnabled:true,bevelSegments:3,steps:1,bevelSize:.035,bevelThickness:.035,curveSegments:16});
 const body=new THREE.Mesh(bodyGeo,new THREE.MeshStandardMaterial({color:0x444444,metalness:.75,roughness:.28}));body.position.z=-.14;group.add(body);
 const texture=await new THREE.TextureLoader().loadAsync('./assets/fullgram-home.jpg');texture.colorSpace=THREE.SRGBColorSpace;texture.anisotropy=Math.min(4,renderer.capabilities.getMaxAnisotropy());
 const screenGeo=new THREE.ShapeGeometry(shape(1.96,4.245,.17),24);const pos=screenGeo.attributes.position,uv=screenGeo.attributes.uv;for(let i=0;i<pos.count;i++)uv.setXY(i,(pos.getX(i)+.98)/1.96,(pos.getY(i)+2.1225)/4.245);
 const screen=new THREE.Mesh(screenGeo,new THREE.MeshBasicMaterial({map:texture,toneMapped:false}));screen.position.z=.045;group.add(screen);
 scene.add(new THREE.AmbientLight(0xffffff,2));const light=new THREE.DirectionalLight(0xffffff,5);light.position.set(-4,5,4);scene.add(light);const edge=new THREE.DirectionalLight(0xffba65,2);edge.position.set(4,0,2);scene.add(edge);
 let targetX=0,targetY=-.12,frame=0,visible=true;
 group.rotation.y=targetY;group.rotation.x=.025;
 function draw(){frame=0;if(!visible||document.hidden||!enabled)return;group.rotation.x+=(targetX-group.rotation.x)*.09;group.rotation.y+=(targetY-group.rotation.y)*.09;renderer.render(scene,camera);if(Math.abs(targetX-group.rotation.x)+Math.abs(targetY-group.rotation.y)>.0005)frame=requestAnimationFrame(draw);}
 function request(){if(!frame&&visible&&!document.hidden)frame=requestAnimationFrame(draw)}
 function resize(){const w=mount.clientWidth,h=mount.clientHeight;renderer.setSize(w,h,false);camera.aspect=w/h;camera.updateProjectionMatrix();request()}
 new ResizeObserver(resize).observe(mount);resize();
 stage.addEventListener('pointermove',e=>{if(e.pointerType==='touch'||!enabled)return;const r=stage.getBoundingClientRect();targetY=((e.clientX-r.left)/r.width-.5)*.38;targetX=((e.clientY-r.top)/r.height-.5)*.14;request()});
 stage.addEventListener('pointerleave',()=>{targetX=0;targetY=-.12;request()});
 new IntersectionObserver(([e])=>{visible=e.isIntersecting;if(visible)request();else{cancelAnimationFrame(frame);frame=0}}).observe(stage);
 document.addEventListener('visibilitychange',()=>{if(!document.hidden)request()});
 renderer.domElement.addEventListener('webglcontextlost',()=>{stage.classList.remove('has-three');cancelAnimationFrame(frame);frame=0});
 renderer.render(scene,camera);stage.classList.add('has-three');
}
init().catch(()=>{enabled=false;stage.classList.remove('has-three')});

