// Bloodmotion and Cinetic both seek this composition by absolute frame.
const canvas=document.querySelector('canvas'), c=canvas.getContext('2d',{alpha:false});
const W=1920,H=1080,pi=Math.PI,red='#ff4356',white='#fffafa',images={};
images.icon=new Image();
images.icon.src='redline_icon.png';
const ready=Promise.all([images.icon.decode(),document.fonts.ready]);
const sat=x=>Math.max(0,Math.min(1,x)), out=x=>1-(1-sat(x))**4;
const smooth=x=>(1-Math.cos(pi*sat(x)))/2, r=(t,a,b)=>smooth((t-a)/(b-a));
const lerp=(a,b,u)=>a+(b-a)*u, blend=(a,b,u)=>a.map((x,i)=>lerp(x,b[i],u));
function layer(f){c.save();f();c.restore()}
function box(x,y,w,h,color){c.fillStyle=color;c.fillRect(x,y,w,h)}
function crop(x,y,w,h,f){layer(()=>{c.beginPath();c.rect(x,y,w,h);c.clip();f()})}
function arc(x,y,r,a,b,w,color){
  c.beginPath();c.arc(x,y,r,a,b);c.lineWidth=w;c.strokeStyle=color;c.stroke();
}
function font(s,weight=600){
  c.font=weight+' '+s+'px "Segoe UI",Arial,sans-serif';c.letterSpacing=-s*.039+'px';
  c.textBaseline='middle';c.textAlign='center';
}
function word(txt,x,y,s,col=white,weight=600){font(s,weight);c.fillStyle=col;c.fillText(txt,x,y)}
function field(t){
  const g=c.createRadialGradient(960+Math.sin(.65*t)*590,1120,0,960,1050,1310);
  g.addColorStop(0,'#981728');g.addColorStop(.52,'#331019');g.addColorStop(1,'#08080c');
  box(0,0,W,H,g);
  layer(()=>{
    c.translate(960,540);c.rotate(-.43);
    for(let i=0;i<16;i++)box(-1400,370+i*26+Math.sin(i*.32+t)*23,2800,1.5,'#ff62721a');
  });
}
function caption(txt,t,a,b){
  const [s,f='']=txt.split('|'),u=out((t-a)/.34),v=r(t,b-.23,b);
  font(74);
  const w=c.measureText(s).width,z=c.measureText(f).width;
  crop(0,38,W,120,()=>{
    word(s,960-z/2,98+93*(1-u-v),74);
    word(f,960+w/2,98+117*(1-u)-93*v,74,red);
  });
}
function pointer(x,y,t,hit,size=1){
  layer(()=>{
    c.translate(x,y);c.scale(size,size);
    const p=sat((t-hit)/.39);
    if(p>0&&p<1)arc(0,0,6+out(p)*26,0,2*pi,2,'rgba(255,60,80,'+(1-p)+')');
    const k=1-.24*Math.sin(pi*sat((t-hit+.09)/.2));c.scale(k,k);
    const path=new Path2D('M0 0 L1 24 L7 18 L11 27 L16 25 L12 16 L21 16Z');
    c.lineJoin='round';c.lineWidth=3;c.strokeStyle='#15151a';c.stroke(path);c.fillStyle='white';c.fill(path);
  });
}
const full=[0,0,1280,712];
let shotTime=0;
function card(view,paint,zoom=1,dy=0,rot=0){
  const arrive=1-out(shotTime/.32);
  zoom*=1-.13*arrive;
  dy+=arrive*102;
  rot+=arrive*.024;
  const [x,y,w,h]=view,k=Math.min(1650/w,801/h)*zoom;
  layer(()=>{
    c.translate(960,593+dy);c.rotate(rot);c.scale(k,k);c.translate(-w/2,-h/2);
    const border=()=>{c.beginPath();c.roundRect(0,0,w,h,Math.min(24/k,14))};
    border();c.shadowColor='#0009';c.shadowBlur=40;c.shadowOffsetY=24;c.fillStyle='#060606';c.fill();
    c.shadowColor='transparent';c.shadowBlur=c.shadowOffsetY=0;
    layer(()=>{c.clip();c.translate(-x,-y);paint(drawTerminal)});
    const edge=c.createLinearGradient(0,0,w,h);
    edge.addColorStop(0,'#ffffff91');edge.addColorStop(.46,'#ffffff21');
    edge.addColorStop(.78,'#ffc8c856');edge.addColorStop(1,'#ffffff36');
    border();c.strokeStyle=edge;c.lineWidth=1.75/k;c.stroke();
  });
}
function shot(name,view,...rest){card(view,show=>show(name),...rest)}
function tach(t){
  const u=out(t/1.8),sweep=r(t,.06,2.64),blast=r(t,2.7,3.68);
  const a0=pi*5/6,span=pi*4/3,angle=a0+span*(.035+.687*sweep+.007*Math.sin(t*9)*sweep);
  const scale=1+1.55*(1-u)+blast*2.1;
  layer(()=>{
    c.translate(960-920*blast,630+120*(1-u));c.scale(scale,scale);c.rotate(-.32*(1-u));
    c.lineCap='round';
    arc(0,0,396,a0,pi*1.64,54,'#47202b');
    arc(0,0,396,pi*1.925,a0+span,54,red);
    arc(0,0,396,a0,Math.min(pi*1.64,angle),54,red);
    layer(()=>{
      c.rotate(angle);
      c.scale(.7+.3*r(t,1.86,2.45),1);
      c.fillStyle=red;
      c.beginPath();c.moveTo(0,-64);c.lineTo(481,-4);c.quadraticCurveTo(499,0,481,4);
      c.lineTo(0,64);c.arc(0,0,64,pi/2,pi*1.5);c.fill();
    });
    c.globalAlpha=out((t-.9)/.5);word('Redline',0,171,84);
  });
}
function strike(t,at,width=.4){
  const q=(t-at)/width+.5;
  if(q<=0||q>=1)return;
  layer(()=>{
    const x=lerp(-2550,2500,smooth(q));
    c.transform(1,0,-.28,1,0,0);box(x-255,-2,2530,H+4,'#e52538');box(x+2275,-2,18,H+4,white);
    for(let i=0;i<6;i++)box(x-270-i*23,-2,9-i,H+4,red);
  });
}
function opener(t,mode){
  if(mode==='type')word('One command.',960,510,152);
  else if(mode==='prompt')shot('status',[0,0,530,184],1.1-.1*out(t/2),-53);
  else tach(t);
}

function blocks(t){
  if(t<7.65){
    caption('Every command gets |a block',t,3.52,7.65);
    const v=blend([-10,40,362,108],[-10,33,557,308],r(t,4.91,5.54));
    card(v,show=>{
      show('diff');
      if(t<4.91){
        const x=28+Math.floor(18*sat((t-3.95)/.8))*10.2;
        box(x,91,300,24,'#060606');box(x,92,8,22,red);box(0,115,560,240,'#060606');
      }else if(t<5.52)box(0,172,640,190,'#060606');
      if(t>6.04){
        const x=lerp(487,242,r(t,6.04,6.52));
        crop(-10,172,575*out((t-6.52)/.3),162,()=>show('selected'));
        pointer(x,lerp(302,249,r(t,6.04,6.52)),t,6.52);
      }
    },1-.09*(1-out((t-3.52)/.5)),0,-.035*(1-out((t-3.52)/.5)));
  }else if(t<9.66){
    caption('Copy, filter or |bookmark',t,7.65,9.66);
    card([945,166,310,264],show=>{
      show('block');
      const y=lerp(253,366,r(t,8.14,8.6))+26*r(t,8.94,9.26);
      box(966,y-12,269,24,'#ffffff18');pointer(1111,y,t,9.43,.78);
    },.88+.12*out((t-7.65)/.4));
  }else{
    caption('Search |just that block',t,9.66,12);
    const u=r(t,10.68,11.04);
    const view=blend([745,29,530,68],[-10,173,547,160],r(u,.24,.76));
    card(view,show=>{
      if(u<.24||u>.76)show('find');
      if(t<10.36){
        const x=775+Math.floor(5*sat((t-9.93)/.43))*7.1;
        box(x,51,66,24,'#121212');box(x,53,1.5,20,red);
      }
      if(u>0&&u<1){
        const [x,y,w,h]=view;
        const lift=Math.sin(u*pi);
        box(x,y,w,h,'rgba(217,30,52,'+sat(lift*2.28)+')');
        if(lift>.44)word('orbit',x+w/2,y+h/2,64*lift);
      }
    });
  }
}
function launch(t){
  if(t<14.23){
    caption('Pick |your shell',t,12,14.23);
    card([230,13,304,202],show=>{
      show('launcher');
      const y=lerp(76,180,r(t,12.54,13.43));
      box(253,y-12,258,24,'#ffffff0e');
      pointer(402,y,t,13.56,.68);
    },.88+.12*out((t-12)/.5));
  }else{
    caption('Worktrees, layouts |and tab groups',t,14.23,16.6);
    const pan=r(t,15.31,15.84);
    card(blend([228,170,560,151],[228,170,308,151],pan),show=>{
      show('layouts');
      if(pan<.2)layer(()=>{
        c.globalAlpha=1-pan*5;show('worktrees');
      });
      const y=215+26*r(t,15.3,15.76)+35*r(t,15.82,16.13);
      if(pan>.2)box(253,y-12,258,24,'#ffffff0e');
      pointer(468,y,t,16.28,.65);
    },.95+.05*r(t,14.23,16.6));
  }
}
function panes(t){
  if(t<18.9){
    caption('One tab. |Three panes.',t,16.6,18.9);
    card([0,0,800,320],show=>{
      if(t<16.97)show('one');
      else if(t<17.9){
        const split=out((t-16.97)/.57);
        show('two',split);
        box(400,0,400*(1-split),320,'#1e1e1e');
      }else show('three',out((t-17.9)/.53));
    },1-.05*r(t,16.6,18.9));
  }else if(t<22.46){
    caption('Type once. |Run in both.',t,18.9,22.46);
    card([0,0,684,142],show=>{
      show(t<20.98?'pairtype':'pairdone');
      if(t<20.67){
        const w=9*Math.floor(18*sat((t-19.56)/1.11));
        for(const x of [35,377]){
          box(x+w,46,179-w,21,x===35?'#1e1e1e':'#060606');
          box(x+w,46,8,19,red);
        }
      }
    },.86+.14*out((t-18.9)/.6));
  }else{
    caption('Zoom into |one pane',t,22.46,24.36);
    const u=r(t,22.46,23.12);
    card(blend([0,0,684,142],[342,0,342,142],u),show=>{
      show('pairdone',u);
      if(u>.98)box(365,107,241*r(t,23.08,23.55),1.7,red);
    });
  }
}
function browse(t){
  if(t<26.52){
    caption('Expand |project folders',t,24.36,26.52);
    card([0,26,250,304],show=>{
      show(t<25.16?'files':'tree');
      pointer(43,lerp(79,149,r(t,24.57,25.15)),t,25.16,.76);
    },1,0,.034*(1-out((t-24.36)/.51)));
  }else if(t<28.35){
    caption('Preview |links on hover',t,26.52,28.35);
    card([0,0,358,165],show=>{
      show(t<27.05?'link':'url');
      pointer(lerp(298,201,r(t,26.52,27.04)),lerp(116,74,r(t,26.52,27.04)),t,27.05,.66);
    });
  }else if(t<30.66){
    caption('Full screen. |True color.',t,28.35,30.66);
    const p=r(t,28.81,29.29);
    card(blend([0,22,410,110],[0,36,450,232],p),show=>{
      if(p<.5)layer(()=>{c.globalAlpha=1-2*p;show('pre')});
      if(p>.35)layer(()=>{
        c.globalAlpha=r(p,.35,1);
        const scale=.54+.46*p;
        c.translate(205+20*p,77+75*p);c.scale(scale,scale);c.translate(-225,-152);
        show('alt');
      });
    },.95+.05*r(t,28.35,30.56));
  }else{
    caption('Save the block |for later',t,30.66,32.18);
    card([0,35,410,153],show=>show(t<31.37?'restore':'bookmark'));
  }
}
function customize(t){
  if(t<34.55){
    caption('Find |any setting',t,32.18,34.55);
    card([0,32,232,62],show=>{
      show('search');
      const n=Math.floor(6*sat((t-32.83)/.65));
      if(n<6){
        const x=23+[0,5.5,12,16.5,21.5,28][n];
        box(x,52,44,22,'#121212');box(x,55,1,15,red);
        box(194,52,17,22,'#121212');
      }
    },.75+.12*out((t-32.18)/.7));
  }else if(t<36.36){
    caption('Choose |your cursor',t,34.55,36.36);
    card([0,0,560,82],show=>{
      show(t<35.58?'cursor':'beam');
      pointer(lerp(363,432,r(t,34.95,35.58)),42,t,35.58,.72);
    });
  }else if(t<38.33){
    caption('Dock the sidebar |on either side',t,36.36,38.33);
    card([0,0,560,82],show=>{
      show(t<37.31?'dock':'rightdock');
      pointer(lerp(400,492,r(t,36.84,37.31)),42,t,37.31,.72);
    });
  }else if(t<40.36){
    caption('Customize the |bottom bar',t,38.33,40.36);
    card([0,0,560,182],show=>{
      show(t<39.21?'chips':'morechips');
      pointer(516,lerp(84,141,r(t,38.75,39.21)),t,39.21,.75);
    });
  }else{
    caption('Sessions |and shortcuts',t,40.36,42.65);
    const i=t<41.42?0:1;
    shot(['options','shortcuts'][i],[0,0,560,182],1,-50*(1-out((t-40.36-i*1.06)/.34)));
  }
}

function performance(t){
  const timing=t>=45.8, a=timing?45.8:42.65, swap=timing?47.17:44;
  const p=r(t,swap-.19,swap+.24), enter=out((t-a)/.36);
  const blood=p>=.5, ratio=timing?809.6/894.5:4905984/13993984;
  const num=timing?(blood?'810 ms':'895 ms'):(blood?'4.91 MB':'13.99 MB');
  const name=blood?'Redline  /  Blood':'Warped  /  Rust';
  const label=timing?'Median time to a visible prompt':'Windows executable size';
  const lift=1-r(t,48.26,48.78);
  layer(()=>{
    c.translate(960,524);
    const z=.86+.14*enter;
    c.scale(z,z);c.globalAlpha=enter;
    if(timing&&lift<1){
      crop(-850,-160,1700,320,()=>word('85 ms sooner',0,300*lift,192,white));
    }
    word(label,0,-229,62,white,500);
    crop(-830,-165,1660,320,()=>{
      word(num,0,-5+(blood?1-p:-p)*337-(1-lift)*340,227,blood?red:white);
    });
    for(let i=0;i<=60;i++){
      const on=i/60<=lerp(1,ratio,p);
      const h=(i%5===0?22:9)*enter;
      box(-550+i*1100/60,163-h,2.5,h,on?(blood?'#ff5266':'#fafafa'):'#ffffff44');
    }
    const width=1100*enter;
    box(-550,173,width,9,'#ffffff26');box(-550,173,width*lerp(1,ratio,p),9,blood?red:white);
    word(timing&&lift<.5?'Windows  /  10 launches per build':name,0,260,49,white,500);
  });
}
function finish(t){
  if(t<52.35){
    const u=r(t,50.4,51.22);
    const view=blend([255,673,330,39],full,u);
    card(view,show=>{
      if(u===1)return show('cover');
      const [x,y,w,h]=view;
      const fit=Math.min(w/1280,h/712);
      const left=x+(w-1280*fit)/2,top=y+(h-712*fit)/2;
      const dock=r(u,.08,.65);
      if(u>.6)layer(()=>{
        c.globalAlpha=r(u,.6,.95);
        c.translate(left,top);
        c.scale(fit,fit);
        show('workspace');
      });
      layer(()=>{
        c.translate(lerp(x+w/2,left+420*fit,dock),lerp(y+h/2,top+695*fit,dock));
        const scale=lerp(1,fit,dock);
        c.scale(scale,scale);
        c.translate(-420,-695);
        show('badges');
      });
    },.92+.12*u,-53,-.037*(1-u));
  }else{
    const u=out((t-52.35)/.76),v=out((t-52.56)/.64);
    const p=out((t-52.35)/.91);
    if(p<1)layer(()=>{
      c.globalAlpha=1-p;
      arc(960,470,184+525*p,0,2*pi,4,red);
      for(let i=0;i<72;i++)layer(()=>{
        c.translate(960,470);c.rotate(i*pi/36);
        box(175+530*p,-2,i%6===0?100:46,4,white);
      });
    });
    const s=lerp(730,318,u);
    c.drawImage(images.icon,960-s/2,540-106*u-s/2,s,s);
    crop(0,600,W,170,()=>word('Redline',960,674+180*(1-v),149));
  }
}
const cuts=[0,3.52,7.65,9.66,12,14.23,16.6,18.9,22.46,24.36,26.52,28.35,32.18,34.55,36.36,38.33,40.36,42.65,45.8,49.86,52.35];
const variant=new URLSearchParams(location.search).get('opening');
function draw(frame){
  const t=frame/60;
  shotTime=t-cuts.filter(a=>a<=t).at(-1);
  field(Math.min(t,53.67));
  if(t<3.52)opener(t,variant);
  else if(t<12)blocks(t);
  else if(t<16.6)launch(t);
  else if(t<24.36)panes(t);
  else if(t<32.18)browse(t);
  else if(t<42.65)customize(t);
  else if(t<49.86)performance(t);
  else finish(t);
  for(const at of [3.52,12,16.6,24.36,32.18,42.65,49.86,52.35])strike(t,at);
}
window.cinetic={canvas,fps:60,frames:3360,ready,draw,cuts:cuts.map(t=>Math.round(t*60))};
const clock={};
Object.defineProperty(clock,'frame',{get(){return this.value||0},set(v){this.value=v;draw(v)}});
const timeline=gsap.timeline({paused:true}).to(clock,{frame:3360,duration:56,ease:'none'});
window.__timelines={main:timeline};
ready.then(()=>draw(clock.frame));