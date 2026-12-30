// Two banks of curved fins, projected onto the same stage as the terminal.
const drawBackdrop = (() => {
  const accents=[0,3.52,12,16.6,24.36,32.18,42.65,45.8,49.86,52.35];

  function light(x,y,radius,colour){
    const g=c.createRadialGradient(x,y,0,x,y,radius);
    g.addColorStop(0,colour);
    g.addColorStop(1,'rgba(0,0,0,0)');
    box(0,0,W,H,g);
  }

  function rail(t,bank,d){
    const path=new Path2D();
    const turn=.37*t+bank*2.7;
    const xEye=115*Math.sin(turn),yEye=54*Math.cos(.77*turn);
    for(let i=0;i<=126;i++){
      const u=i/126, x=2900*u-480;
      const twist=.48*Math.sin(2.8*u+turn*.53)+.24;
      const z=170*Math.cos(3.4*u+.36*turn)+d*Math.sin(twist);
      const y=1090-900*u-700*u**4+110*Math.cos(4.7*u+turn)
             +d*Math.cos(twist);
      const k=1750/(1750-z);
      const px=960+(x-960-xEye)*k;
      const py=540+(y-540-yEye)*k;
      if(!i)path.moveTo(px,py);
      else path.lineTo(px,py);
    }
    return path;
  }

  function bank(t,side,kick){
    layer(()=>{
      if(side){c.translate(W,H);c.rotate(pi)}
      const phase=.37*t+2.7*side;
      const brightest=1390+321*Math.sin(phase*.81)+135*kick;
      const space=side?154:155*(1-r(t,2.62,3.62));
      const shape=d=>rail(t,side,414+d+space);
      const edges=[-120,-98,-70,-35,0,45,105,181,279,405,565];
      const surfaces=edges.map(shape);
      const metal=c.createLinearGradient(brightest-980,0,brightest+760,260);
      for(const [u,col] of [[0,'#080910'],[.22,'#18151f'],[.38,'#391421'],[.54,'#911024'],
        [.63,'#ce2332'],[.685,'#832330'],[.74,'#511522'],[.91,'#15101c'],[1,'#080810']])
        metal.addColorStop(u,col);
      function stroke(path,width,colour,opacity){
        c.globalAlpha=opacity;c.strokeStyle=colour;c.lineWidth=width;c.stroke(path);
      }
      for(const [i,path] of surfaces.entries()){
        const face=new Path2D(path);
        face.lineTo(2900,2300);face.lineTo(-600,2300);face.closePath();
        c.globalAlpha=1;c.fillStyle='#08080e';c.fill(face);
        c.globalAlpha=.19+.25*Math.cos(.58*(i-5))**2;
        c.fillStyle=metal;c.fill(face);
        layer(()=>{
          c.clip(face);
          const spacing=edges[i+1]-edges[i]||200;
          for(const [size,alpha] of [[1.4,.18],[.68,.23],[.22,.37]])
            stroke(path,spacing*size,metal,alpha);
          stroke(path,2.4,metal,.92);
        });
        stroke(path,1.25,'#ff7a82',.09);
      }
      const rim=surfaces[4];
      const g=c.createLinearGradient(brightest-740,0,brightest+650,0);
      for(const [pos,color] of [[0,'#b0062300'],[.28,'#d50f30'],[.49,'#ff2d3a'],
        [.56,'#ff958b'],[.62,'#ff2637'],[.88,'#f01330'],[1,'#e7203100']])g.addColorStop(pos,color);
      c.globalCompositeOperation='lighter';
      for(const [width,opacity] of [[65,.024],[35,.045],[14,.09],[5,.26],[2,.79]])
        stroke(rim,width,g,opacity*(.8+kick*.2));
      stroke(surfaces[6],1.5,g,.34);
      // Short highlights travel along the bend. Absolute time keeps random frame seeks stable.
      for(const [i,lag,length] of [[4,0,395],[5,.07,264],[2,.14,151]]){
        const cycle=(t*.36+.16*side-lag+.2)%1;
        const x=-680+3560*cycle;
        const spec=c.createLinearGradient(x-length,0,x+length*.4,0);
        spec.addColorStop(0,'#ec132600');
        spec.addColorStop(.54,'#f4303f');
        spec.addColorStop(.68,'#ff8982');
        spec.addColorStop(1,'#e8243200');
        const intensity=i===4?.85:.38;
        stroke(surfaces[i],19,spec,.075*intensity);
        stroke(surfaces[i],6,spec,.24*intensity);
        stroke(surfaces[i],2.2,spec,intensity);
      }
    });
  }

  return function drawBackdrop(t){
    const kick=accents.reduce((value,at)=>value+Math.exp(-(((t-at)/.39)**2)),0);
    box(0,0,W,H,'#080810');
    light(1080+510*Math.sin(.43*t),1080,1280,'#9c1229');
    light(100,265,810,'#3b0e1b');
    bank(t,1,kick);
    bank(t,0,kick);
    light(320,1120,1010,'#b00d2736');
    light(990,81,904,'#09070ff7');
    light(940,-58,756,'#08070ee6');
    light(633,1190,988,'#9e142b7a');
    light(960,430,894,'#05050b65');
  };
})();
