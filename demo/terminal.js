// Logical coordinates match the 1280 x 712 Redline window. Every path and glyph
// is painted under the current camera transform, without an intermediate bitmap.
const drawTerminal = (() => {
  const icons = Object.fromEntries(Object.entries(redlineIcons).map(([name, [w, h, paths]]) =>
    [name, [w, h, paths.map(([d, rule]) => [new Path2D(d), rule])]]));
  const bg = '#060606', panel = '#1e1e1e', line = '#383838', ink = '#f6f6f6';
  const gray = '#a5a5a5', accent = '#e52538', selection = '#360e15';
  const mono = '"JetBrainsMono NFM","JetBrains Mono","Cascadia Mono",Consolas,monospace';
  const url = 'https://github.com/asterxsk/redline';

  function icon(name, x, y, size=14, color=gray) {
    const [w,h,paths] = icons[name], k = size/Math.max(w,h);
    layer(() => {
      c.translate(x-w*k/2,y-h*k/2);
      c.scale(k,k);
      c.fillStyle=color;
      for (const [path, rule] of paths) c.fill(path,rule);
    });
  }

  function pill(x,y,w,h,radius,fill,edge) {
    c.beginPath();
    c.roundRect(x,y,w,h,radius);
    c.fillStyle=fill;
    c.fill();
    if (edge) {
      c.lineWidth=1;
      c.strokeStyle=edge;
      c.stroke();
    }
  }

  function label(text,x,y,size=12,colour=ink,weight=400,align='left') {
    c.font=weight+' '+size+'px "Segoe UI",Arial,sans-serif';
    c.textAlign=align;
    c.textBaseline='middle';
    c.fillStyle=colour;
    c.fillText(text,x,y-.25);
  }

  function cells(text,x,y,size=15,colour='#fff',bold=false) {
    c.font=(bold?'700 ':'400 ')+size+'px '+mono;
    c.textBaseline='alphabetic';
    c.textAlign='left';
    c.fillStyle=colour;
    c.fillText(text,x,y+size*.36);
  }

  function branchMark(x,y,s,col) {
    layer(()=>{
      c.translate(x,y);
      c.scale(s/15,s/15);
      c.strokeStyle=col;
      c.lineWidth=1.7;
      c.beginPath();
      c.moveTo(2,-9);c.lineTo(2,9);
      c.moveTo(2,2);c.lineTo(6,-2);c.lineTo(6,-6);
      c.stroke();
      box(4,-7,4,2,col);
    });
  }

  function prompt(x,y,s=15,color=false,took=false) {
    const k=s*.6, pink='#ff89fa';
    cells('Orbit',x,y,s,color?'#b5d2ff':'#fff',color);
    cells('on',x+k*6,y,s);
    branchMark(x+9*k,y,s,color?pink:'#fff');
    cells('feature/pulse',x+11*k,y,s,color?pink:'#fff',color);
    cells('[!]'+(took?' took 2s':''),x+25*k,y,s,color?'#ff785e':'#fff');
  }

  function command(x,y,text='',s=15,colored=false) {
    const k=s*.6;
    layer(()=>{
      c.translate(x+.46*k,y);c.scale(s/15,s/15);
      c.fillStyle=colored?'#c2ed64':'#fff';
      c.fill(new Path2D('M -2.5 -5.3 H .2 L 2.7 0 L .2 5.3 H -2.5 L 0 0 Z'));
    });
    const at=text.indexOf(' --');
    cells(at<0?text:text.slice(0,at),x+2*k,y,s);
    if(at>=0) cells(text.slice(at),x+(at+2)*k,y,s,'#8e8e8e');
  }

  function caret(x,y,focused=true) {
    box(x,y-9.5,9,19,focused?accent:'#7e2a32');
    if(!focused) box(x+1.4,y-8,6.2,16,panel);
  }

  function status(x,y,s=15) {
    for(const [i,file] of ['src/orbit.blood','tests/orbit_tests.blood'].entries()) {
      cells('M',x+s*.6,y+i*s*1.25,s,'#ff6b49');
      cells(file,x+s*1.8,y+i*s*1.25,s);
    }
  }

  function branches(x,y) {
    cells('  feature/glow',x,y);
    cells('*',x,y+19);
    cells('  feature/pulse',x,y+19,15,'#b5f637');
    cells('  main',x,y+38);
  }

  function tabs() {
    pill(20,5,24,24,4,'#292929');
    icon('layout-left',32,17,16,ink);
    box(52,0,200,34,'#121212');
    for(const x of [52,252,451])box(x,0,1,34,line);
    icon('powershell',136,16.5);label('Orbit',147,17);
    icon('settings',328,16.5);label('Settings',340,17,12,gray);
    box(0,34,1280,1,line);
    icon('plus',468,17);icon('chevron-down',489,17,11);
    icon('settings',1119,17,16);
    box(1160,17,10,1,ink);
    c.strokeStyle=ink;c.lineWidth=1;c.strokeRect(1206.5,12.5,9,9);
    icon('x-close',1257,17,15,ink);
  }

  function header(x,y,w,active) {
    if(active){c.fillStyle=accent;c.beginPath();c.moveTo(x,y);c.lineTo(x+14,y);c.lineTo(x,y+14);c.fill()}
    box(x,y+28,w,1,panel);
    icon('powershell',x+w/2-20,y+14,13);
    label('Orbit',x+w/2-8,y+14,12,gray);
    icon('x-close',x+w-17,y+14,10);
  }

  function blocks(name) {
    const find=name==='find', selected=name==='selected'||find;
    prompt(8,82,17);command(8,102,'git status --short',17);status(8,124,17);
    box(-10,172,1290,1,panel);
    if(name==='status'){prompt(8,220,17);command(8,242);box(28,232,11,21,accent);return}
    if(selected)box(-10,172,1290,162,selection);
    if(find) for(const [x,y] of [[8,210],[59,253],[79,274]])box(x,y,51,21,'#75502a');
    prompt(8,220,17);command(8,242,'git diff --stat',17);
    for(const [i,file] of ['src/orbit.blood','tests/orbit_tests.blood'].entries()){
      const y=263+21*i;
      cells(' '+file.padEnd(24)+'| 2 ',8,y,17);
      cells('+',304,y,17,'#a7e758');cells('-',314,y,17,'#ff7048');
    }
    cells(' 2 files changed, 2 insertions(+), 2 deletions(-)',8,306,17);
    box(-10,333,1290,1,panel);
    if(find){
      pill(760.5,44.5,499,37,6,panel,line);
      pill(765.5,48.5,331,29,5,'#121212','#303030');
      cells('orbit',775,65,12);box(811,53,1,20,accent);
      label('.*',1051,64,10,gray);label('Aa',1079,64,10,gray);
      pill(1100,50,33,25,5,'#680e18');label('Block',1104,64,10,'#ff5466');
      label('1 / 3',1138,64,10,gray);
      ['chevron-down','chevron-up','x-close'].forEach((id,i)=>icon(id,1195+i*26,62,12));
    }
  }

  function blockMenu() {
    pill(960.5,181.5,279,229,6,panel,line);
    const entries=[
      [201,'Copy','Ctrl Shift C'],[227,'Copy command'],[253,'Copy output','Ctrl Alt Shift C'],
      [279,'Copy prompt'],[305,'Copy working directory'],[340,'Find within block','Ctrl Shift F'],
      [366,'Toggle block filter'],[392,'Toggle bookmark','Ctrl Shift B']
    ];
    for(const [y,title,keys] of entries){
      label(title,974,y,12);
      if(keys)label(keys,1226,y,11,gray,400,'right');
    }
    box(968,321,264,1,line);
  }

  function launcher(shells,submenu) {
    pill(248.5,shells?31.5:197.5,267,shells?165:96,6,panel,line);
    const entries=[
      [50,'terminal','Terminal','Ctrl Shift T'],[76,'powershell','PowerShell'],
      [102,'powershell','Windows PowerShell'],[128,'git-bash','bash.exe'],
      [154,'terminal','Command Prompt'],[180,'terminal','WSL'],
      [215,'worktree','New worktree'],[241,'plus','New tab config'],
      [276,'layers','New tab group']
    ];
    if(submenu)pill(252,202,260,26,5,'#292929');
    for(const [y,id,title,key] of entries){
      if((y<197)!==shells)continue;
      icon(id,268,y,14,'#ddd');
      label(title,284,y,12);
      if(key)label(key,502,y,11,gray,400,'right');
      if(id==='worktree'||id==='plus')icon('chevron-right',498,y,11,gray);
    }
    if(!shells)box(256,258,252,1,line);
    if(submenu){
      pill(520.5,202.5,247,72,6,panel,line);
      icon('git-branch-02',540,221,14,ink);label('feature/pulse (main)',556,221);
      box(528,238,232,1,line);
      icon('plus',540,257,14);label('Create new worktree...',556,257);
    }
  }

  function panes(name,progress) {
    if(name==='one'){
      prompt(14,57,15,true);command(14,76,'',15,true);caret(32,76);
      return;
    }
    const three=name==='three';
    box(0,0,400,320,panel);
    const split=three?320-160*progress:0;
    if(three)box(400,0,400,split,panel);
    box(399,0,1,320,line);
    for(const [x,y] of [[0,0],[400,0],...three?[[400,160]]:[]]){
      if(x===400&&(!three||y===160))c.globalAlpha*=r(progress,.965,1);
      const active=x===400&&y===(three?160:0);
      header(x,y,400,active);
      prompt(x+14,y+61,15,true);
      command(x+14,y+80,'',15,true);
      caret(x+32,y+80,active);
    }
    if(three)box(400,split-1,400,1,line);
  }

  function synced(done,zoom) {
    box(0,0,342,142,panel);box(341,0,1,142,line);
    for(const x of [0,342]){
      c.globalAlpha=x===0?1-r(zoom,0,.045):1;
      prompt(x+17,37,15,true);
      command(x+17,56,'git status --short',15,true);
      if(done)status(x+17,77);
      else caret(x+197,56,x!==0);
    }
  }

  function files(open,git=false){
    const top=git?102:52;
    if(git){
      label('GIT',16,47,11,gray,600);label('feature/pulse  • 2',16,74,12);
    }
    pill(10,top-12,158,25,4,line);
    icon('chevron-down',26,top);icon('folder',46,top,17,ink);label('Orbit',62,top,14);
    ['chevron-up','refresh','x-close'].forEach((id,i)=>icon(id,180+24*i,top,14));
    const items=[
      ...git?[]:[['.git',1]],['assets',1],['docs',1],['src',1],
      ...open?[['main.blood',2],['orbit.blood',2]]:[],
      ['tests',1], ...git?[['orbit_tests.blood',2]]:[['.gitignore',0]],
      ['orbit.toml',0], ...git?[['preview.ps1',0]]:[],['README.md',0]
    ];
    items.forEach(([name,kind],i)=>{
      const dir=kind===1, x=kind===2?78:62, y=top+25*(i+1);
      const expanded=open&&(name==='src'||git&&name==='tests');
      if(expanded&&!git)pill(10,y-13,230,25,4,panel);
      if(dir)icon(expanded?'chevron-down':'chevron-right',42,y,14,expanded?ink:gray);
      icon(dir?'folder':'file',x,y,17,expanded?ink:gray);
      label(name,x+16,y,14,expanded?ink:'#c6c6c6');
    });
    box(250,35,1,677,panel);
  }

  function spectrum(x,y){
    // Orbit's terminal output uses whole character cells as color swatches.
    for(let j=0;j<10;j++)for(let i=0;i<46;i++){
      if(Math.abs(j-4.5)>1.5+3.5*Math.cos(i*.18+.4)**2)continue;
      const a=.5+.5*Math.sin(.16*i+.52*j), b=.5+.5*Math.cos(.18*i-.47*j);
      const rgb=[85+170*a,25+80*b,56+192*(1-a)*b].map(Math.round);
      box(x+9*i,y+18.8*j,9.22,19.03,'rgb('+rgb.join(',')+')');
    }
  }

  function preview(x,y) {
    cells('>',x,y,15,'#ff3d52');cells('Orbit',x+27,y);
    cells('/  color study',x+99,y,15,'#a09ab8');
    spectrum(x,y+27);
    cells('√',x,y+243,15,'#5ce0a3');cells('Preview ready',x+27,y+243);
    cells(url,x,y+262);
  }

  function live(name) {
    if(name==='alt'){
      spectrum(18,58);
      return;
    }
    if(name==='bookmark'){
      box(0,35,410,90,selection);
      icon('bookmark',385,56,18,accent);
      pill(139,139,132,36,5,'#292929');
      label('Block bookmarked',205,157,12,ink,400,'center');
    }
    prompt(18,71,15,true);
    command(18,90,'.\\live.ps1',15,true);
    if(name==='pre')caret(126,90);
  }

  function link(hover) {
    cells('√',20,48,15,'#5ce0a3');
    cells('Preview ready',47,48);
    cells(url,20,70);
    if(hover){
      box(20,78,315,1,accent);
      pill(20,118,255,26,13,'#121212',line);
      cells(url,32,131,11);
    }
  }

  function cover(withBadges) {
    tabs();
    files(true,true);
    box(251,35,514,643,panel);
    header(251,35,514,false);header(765,35,515,true);
    prompt(261,108,15,true);command(261,127,'git status --short',15,true);status(261,146);
    prompt(261,234);command(261,253,'git branch');branches(261,272);
    prompt(261,380);command(261,399);caret(279,399,false);
    prompt(775,108);command(775,127,'.\\preview.ps1');
    preview(793,164);
    box(765,471,515,1,panel);
    prompt(775,516);command(775,535);caret(793,535);
    box(251,678,1029,1,panel);
    if(withBadges)badges();
  }

  function badges(compact=false) {
    for(const [x,w,id,text] of [[263,61,'folder','Orbit'],[332,133,'git-branch-02','feature/pulse •2'],[473,98,'powershell','PowerShell'],[1153,115,'layers','2 panes · 15pt']]){
      const last=x>1000;
      if(last&&compact)continue;
      pill(x+.5,685.5,w-1,20,4,'#121212',line);
      icon(id,x+12,695.5,16,last?gray:ink);
      label(text,x+23,697,13.5,last?gray:ink,last?400:600);
    }
  }

  const options=[
    ['Default shell','Cycle through detected shells','Auto (default)'],
    ['New session directory','Choose where sessions start',['Home','Previous']],
    ['New tab placement','Insert new tabs at this position',['End','After current']]
  ];
  const shortcuts=[
    ['New tab','Tabs','Ctrl Shift T',104],['Reopen closed session','Tabs','Ctrl Alt T',90],
    ['Close pane or tab','Tabs','Ctrl Shift W',104]
  ];

  function settings(name) {
    if(name==='search'){
      pill(14.5,48.5,203,29,6,'#121212',accent);
      label('cursor',23,64,12);
      box(57,55,1,14,accent);
      icon('x-close',203,64,9);
      return;
    }
    const rows={
      cursor:[['Cursor style','Shape of the terminal cursor',['Block','Beam','Underline']]],
      dock:[['Sidebar position','Dock the sidebar to an edge',['Left','Right']]],
      chips:[
        ['Clock chip','Display the local time',false],
        ['12-hour clock format','Use AM and PM',false],
        ['Pane & font info chip','Show pane count and text size',false]
      ],
      options,shortcuts
    };
    const page={beam:'cursor',rightdock:'dock',morechips:'chips'}[name]||name;
    const selected=page!==name;
    const control=(x,y,w,text,active=false)=>{
      const fill=active?accent:panel;
      pill(x+.5,y-12.5,w-1,25,5,fill,active?fill:line);
      label(text,x+w/2,y,12,ink,600,'center');
    };
    rows[page].forEach(([title,desc,value,width=190],i)=>{
      const y=41+i*50;
      if(i)box(22,y-25,516,1,line);
      label(title,22,y-8,13,ink,600);
      label(desc,22,y+9,12,gray);
      if(Array.isArray(value)){
        const w=value.length===2?92:70;
        value.forEach((v,j)=>control(538-(value.length-j)*w,y,w,v,j===Number(selected)));
      }else if(typeof value==='boolean'){
        const on=selected&&i===2;
        pill(498,y-11,40,22,11,on?accent:'#2b2b2b');
        pill(on?519:501,y-8,16,16,8,on?'white':'#e5e5e5');
      }else control(538-width,y,width,value);
    });
  }

  return function drawTerminal(name,progress=0) {
    layer(()=>{
      c.letterSpacing='0px';
      c.fontKerning='none';
      c.textRendering='geometricPrecision';
      if(name!=='badges')box(-12,0,1292,712,bg);
      switch(name){
        case 'status': case 'diff': case 'selected': case 'find': return blocks(name);
        case 'block': return blockMenu();
        case 'launcher': case 'worktrees': case 'layouts':
          return launcher(name==='launcher',name==='worktrees');
        case 'one': case 'two': case 'three': return panes(name,progress);
        case 'pairtype': case 'pairdone': return synced(name==='pairdone',progress);
        case 'files': case 'tree': return files(name==='tree');
        case 'badges': return badges(true);
        case 'workspace': case 'cover': return cover(name==='cover');
        case 'link': case 'url': return link(name==='url');
        case 'pre': case 'alt': case 'restore': case 'bookmark': return live(name);
        case 'search': case 'cursor': case 'beam': case 'dock': case 'rightdock':
        case 'chips': case 'morechips': case 'options': case 'shortcuts': return settings(name);
        default: throw new Error('Unknown terminal state '+name);
      }
    });
  };
})();
