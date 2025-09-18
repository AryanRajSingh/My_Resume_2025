const colors=["#00ffcc","#ff4d4d","#ffcc00","#4d79ff","#ff66ff"];
let mouse={x:null,y:null};
window.addEventListener("mousemove",e=>{mouse.x=e.x; mouse.y=e.y;});

// Canvas setup
const canvas=document.getElementById("circuit-bg");
const ctx=canvas.getContext("2d");
let width=canvas.width=window.innerWidth;
let height=canvas.height=window.innerHeight;
window.addEventListener("resize",()=>{
  width=canvas.width=window.innerWidth;
  height=canvas.height=window.innerHeight;
});

// Nodes (PCB points)
const nodes=[];
for(let i=0;i<100;i++){
  nodes.push({
    x:Math.random()*width,
    y:Math.random()*height,
    vx:(Math.random()-0.5)*0.3,
    vy:(Math.random()-0.5)*0.3,
    radius:Math.random()*2+1
  });
}

// Floating chips
const chips=[];
for(let i=0;i<25;i++){
  chips.push({
    x:Math.random()*width,
    y:Math.random()*height,
    size:Math.random()*15+10,
    glow:Math.random()*0.5+0.5
  });
}

// Orbiting chips
const orbitChips=[];
for(let i=0;i<6;i++){
  const chipEl=document.createElement("div");
  chipEl.className="robot";
  chipEl.style.width="25px";
  chipEl.style.height="25px";
  chipEl.innerText="💠";
  chipEl.style.background=colors[i%colors.length];
  document.body.appendChild(chipEl);
  orbitChips.push({el:chipEl,angle:i*60*Math.PI/180,radius:80,speed:0.01});
}

// Robots
const robotsContainer=document.getElementById("robots-container");
const robotTypes=["🤖","🦾","🛠️","⚙️","🕹️"];
const robots=[];
for(let i=0;i<5;i++){
  const r=document.createElement("div"); 
  r.className="robot"; 
  r.innerText=robotTypes[i];
  r.style.left=Math.random()*window.innerWidth+"px"; 
  r.style.top=Math.random()*window.innerHeight*0.8+"px"; 
  r.style.background = colors[i % colors.length];
  robotsContainer.appendChild(r);
  robots.push({
    el:r,
    vx:(Math.random()*0.5+0.2)*(Math.random()<0.5?-1:1),
    vy:(Math.random()*0.3)*(Math.random()<0.5?-1:1)
  });
}

// Semiconductor uses
const semiconductorUses=[
  {icon:"💡",text:"LED & Lighting"},
  {icon:"📱",text:"Mobile & Gadgets"},
  {icon:"🖥️",text:"Computers"},
  {icon:"🎮",text:"Gaming Consoles"},
  {icon:"🚗",text:"Automobiles"},
  {icon:"⚡",text:"Power Electronics"}
];
const useElements=[];
semiconductorUses.forEach((use,i)=>{
  const div=document.createElement("div");
  div.className="robot"; 
  div.innerText=use.icon; 
  div.title=use.text;
  div.style.width="40px"; 
  div.style.height="40px"; 
  div.style.fontSize="1.2rem"; 
  div.style.background=colors[i%colors.length];
  document.body.appendChild(div);
  useElements.push({el:div,angle:i*60*Math.PI/180,radius:150,speed:0.005+Math.random()*0.005});
});

// Animate PCB, nodes, chips
function animateCanvas(){
  ctx.clearRect(0,0,width,height);

  // Nodes & lines
  nodes.forEach((n,i)=>{
    n.x+=n.vx; n.y+=n.vy;
    if(n.x<0||n.x>width) n.vx*=-1;
    if(n.y<0||n.y>height) n.vy*=-1;

    const nodeColor=colors[i%colors.length];
    let dx=mouse.x-n.x, dy=mouse.y-n.y;
    let dist=Math.sqrt(dx*dx+dy*dy);
    let alpha=dist<150?0.5+(150-dist)/150*0.5:0.15;

    ctx.beginPath();
    ctx.arc(n.x,n.y,n.radius,0,Math.PI*2);
    ctx.fillStyle=`rgba(${parseInt(nodeColor.slice(1,3),16)},${parseInt(nodeColor.slice(3,5),16)},${parseInt(nodeColor.slice(5,7),16)},${alpha})`;
    ctx.fill();

    for(let j=i+1;j<nodes.length;j++){
      const n2=nodes[j]; 
      const dx2=n.x-n2.x, dy2=n.y-n2.y;
      const dist2=Math.sqrt(dx2*dx2+dy2*dy2);
      if(dist2<120){
        ctx.beginPath();
        ctx.strokeStyle=`rgba(${parseInt(nodeColor.slice(1,3),16)},${parseInt(nodeColor.slice(3,5),16)},${parseInt(nodeColor.slice(5,7),16)},0.2)`;
        ctx.lineWidth=1;
        ctx.moveTo(n.x,n.y);
        ctx.lineTo(n2.x,n2.y);
        ctx.stroke();
      }
    }
  });

  // Floating chips
  chips.forEach((c,i)=>{
    const chipColor=colors[i%colors.length];
    ctx.beginPath(); 
    ctx.rect(c.x,c.y,c.size,c.size); 
    ctx.fillStyle=`rgba(${parseInt(chipColor.slice(1,3),16)},${parseInt(chipColor.slice(3,5),16)},${parseInt(chipColor.slice(5,7),16)},${c.glow})`; 
    ctx.fill();
    ctx.strokeStyle=chipColor; 
    ctx.lineWidth=1; 
    ctx.stroke();
    c.x+=Math.sin(Date.now()*0.001)*(0.3+i*0.01); 
    c.y+=Math.cos(Date.now()*0.001)*(0.3+i*0.01);
  });

  requestAnimationFrame(animateCanvas);
}
animateCanvas();

// Orbit chips animation
function orbitAnimation(){ 
  orbitChips.forEach(o=>{
    o.angle+=o.speed;
    const cx=window.innerWidth/2;
    const cy=window.innerHeight/2;
    o.el.style.left=cx+o.radius*Math.cos(o.angle)+"px"; 
    o.el.style.top=cy+o.radius*Math.sin(o.angle)+"px";
  }); 
  requestAnimationFrame(orbitAnimation);
}
orbitAnimation();

// Robots movement
function moveRobots(){ 
  robots.forEach(r=>{
    let left=parseFloat(r.el.style.left),
        top=parseFloat(r.el.style.top);
    left+=r.vx; top+=r.vy;
    if(left<0||left>window.innerWidth-50) r.vx*=-1;
    if(top<0||top>window.innerHeight-50) r.vy*=-1;
    r.el.style.left=left+"px"; r.el.style.top=top+"px";
  }); 
  requestAnimationFrame(moveRobots);
}
moveRobots();

// Semiconductor uses orbit
function orbitSemiconductorUses(){ 
  const chipCenter={x:window.innerWidth/2,y:window.innerHeight/2};
  useElements.forEach(u=>{
    u.angle+=u.speed;
    u.el.style.left=chipCenter.x+u.radius*Math.cos(u.angle)-20+"px";
    u.el.style.top=chipCenter.y+u.radius*Math.sin(u.angle)-20+"px";

    // Draw line from center to each use
    ctx.beginPath();
    ctx.moveTo(chipCenter.x,chipCenter.y);
    ctx.lineTo(chipCenter.x+u.radius*Math.cos(u.angle),chipCenter.y+u.radius*Math.sin(u.angle));
    ctx.strokeStyle="#fff4";
    ctx.lineWidth=1;
    ctx.stroke();
  });
  requestAnimationFrame(orbitSemiconductorUses);
}
orbitSemiconductorUses();

// Animate sections on scroll
document.addEventListener('DOMContentLoaded', () => {
  const sections = document.querySelectorAll('section');

  const observer = new IntersectionObserver(entries => {
    entries.forEach(entry => {
      if(entry.isIntersecting){
        entry.target.classList.add('visible'); // add neon glow + fade-in
      }
    });
  }, {
    threshold: 0.2
  });

  sections.forEach(section => {
    observer.observe(section);
  });
});

