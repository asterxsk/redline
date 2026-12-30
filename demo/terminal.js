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

  function tabs(count=1,active=0,sync=false,side=false,light=false) {
    const edge=light?'#d3d3d3':line, fg=light?'#202020':ink;
    const glyph=light?'#636363':gray;
    box(0,0,1280,35,light?'white':bg);
    if(side) pill(20,5,24,24,4,'#292929');
    icon('layout-left',32,17,16,side?ink:glyph);
    for(let i=0;i<count;i++){
      const x=52+200*i, fast=i===2&&sync;
      if(i===active) box(x,0,200,34,light?'#f3f3f3':i===2?panel:'#121212');
      box(x,0,1,34,edge);
      icon(fast?'link-horizontal':i===1?'settings':'powershell',x+(i===1?76:count===3?78:84),16.5,14,fast?accent:glyph);
      const title=i===1?'Settings':count===3?(i+1)+': Orbit':'Orbit';
      label(title,x+(i===1?88:count===3?89:95),17,12,i===active?fg:glyph);
      if(i===2){pill(x+174,6,20,20,4,'#292929');icon('x-close',x+184,16,10)}
    }
    const end=52+200*count;
    box(end-1,0,1,34,edge);box(0,34,1280,1,edge);
    icon('plus',end+16,17,14,glyph);icon('chevron-down',end+37,17,11,glyph);
    icon('settings',1119,17,16,glyph);
    box(1160,17,10,1,fg);
    c.strokeStyle=fg;c.lineWidth=1;c.strokeRect(1206.5,12.5,9,9);
    icon('x-close',1257,17,15,fg);
  }

  function header(x,y,w,active) {
    if(active){c.fillStyle=accent;c.beginPath();c.moveTo(x,y);c.lineTo(x+14,y);c.lineTo(x,y+14);c.fill()}
    box(x,y+28,w,1,panel);
    icon('powershell',x+w/2-20,y+14,13);
    label('Orbit',x+w/2-8,y+14,12,gray);
    icon('x-close',x+w-17,y+14,10);
  }

  function blocks(name) {
    const find=name==='find', selected=['selected','find','block','worktrees'].includes(name);
    tabs();
    prompt(8,82,17);command(8,102,'git status --short',17);status(8,124,17);
    box(0,172,1280,1,panel);
    if(name==='status'){prompt(8,220,17);command(8,242);box(28,232,11,21,accent);return}
    if(selected)box(0,172,1280,162,selection);
    if(find) for(const [x,y] of [[8,210],[59,253],[79,274]])box(x,y,51,21,'#75502a');
    prompt(8,220,17);command(8,242,'git diff --stat',17);
    for(const [i,file] of ['src/orbit.blood','tests/orbit_tests.blood'].entries()){
      const y=263+21*i;
      cells(' '+file.padEnd(24)+'| 2 ',8,y,17);
      cells('+',304,y,17,'#a7e758');cells('-',314,y,17,'#ff7048');
    }
    cells(' 2 files changed, 2 insertions(+), 2 deletions(-)',8,306,17);
    box(0,333,1280,1,panel);
    prompt(8,381,17);command(8,403,'',17);
    if(find){
      pill(760.5,44.5,499,37,6,panel,line);
      pill(765.5,48.5,331,29,5,'#121212','#303030');
      cells('orbit',775,65,12);box(811,53,1,20,accent);
      label('.*',1051,64,10,gray);label('Aa',1079,64,10,gray);
      pill(1100,50,33,25,5,'#680e18');label('Block',1104,64,10,'#ff5466');
      label('1 / 3',1138,64,10,gray);
      ['chevron-down','chevron-up','x-close'].forEach((id,i)=>icon(id,1195+i*26,62,12));
    }
    if(name==='block')blockMenu();
    if(name==='launcher'||name==='worktrees')launcher(name==='worktrees');
  }

  function blockMenu() {
    icon('dots-vertical',1254,192,14,ink);
    pill(960.5,181.5,279,290,6,panel,line);
    const entries=[
      [201,'Copy','Ctrl Shift C'],[227,'Copy command'],[253,'Copy output','Ctrl Alt Shift C'],
      [279,'Copy prompt'],[305,'Copy working directory'],[340,'Find within block','Ctrl Shift F'],
      [366,'Toggle block filter'],[392,'Toggle bookmark','Ctrl Shift B'],
      [427,'Scroll to top of block'],[453,'Scroll to bottom of block']
    ];
    for(const [y,title,keys] of entries){
      label(title,974,y,12);
      if(keys)label(keys,1226,y,11,gray,400,'right');
    }
    for(const y of [321,408])box(968,y,264,1,line);
  }

  function launcher(submenu) {
    pill(277,4,24,25,4,'#292929');icon('chevron-down',289,17,11);
    pill(248.5,31.5,267,298,6,panel,line);
    const entries=[
      [50,'terminal','Terminal','Ctrl Shift T'],[76,'powershell','PowerShell'],
      [102,'powershell','Windows PowerShell'],[128,'git-bash','bash.exe'],
      [154,'terminal','Command Prompt'],[180,'terminal','WSL'],
      [215,'worktree','New worktree'],[241,'plus','New tab config'],
      [276,'layers','New tab group'],[312,null,'Reopen closed session','Ctrl Alt T']
    ];
    if(submenu)pill(252,202,260,26,5,'#292929');
    for(const [y,id,title,key] of entries){
      if(id)icon(id,268,y,14,'#ddd');
      label(title,id?284:262,y,12,id?ink:'#737373');
      if(key)label(key,502,y,11,id?gray:'#737373',400,'right');
      if(id==='worktree'||id==='plus')icon('chevron-right',498,y,11,gray);
    }
    for(const y of [197,258,293])box(256,y,252,1,line);
    if(submenu){
      pill(520.5,202.5,247,72,6,panel,line);
      icon('git-branch-02',540,221,14,ink);label('feature/pulse (main)',556,221);
      box(528,238,232,1,line);
      icon('plus',540,257,14);label('Create new worktree...',556,257);
    }
  }

  function panes(name){
    const pair=name.startsWith('pair'), done=name==='pairdone', three=name==='three';
    tabs(3,2,pair);
    if(name==='one'){
      prompt(10,78,15,true);command(10,97,'',15,true);caret(28,97);
      box(0,179,1280,1,panel);return;
    }
    box(0,35,640,677,panel);box(639,35,1,677,'#2c2c2c');
    if(three)box(640,35,640,321,panel);
    header(0,35,640,false);header(640,35,640,!three);
    prompt(10,108,15,true);
    if(name==='two'){command(10,127,'',15,true);caret(28,127,false);caret(650,89);return}
    command(10,127,'git branch',15,true);branches(10,146);
    prompt(10,253);
    prompt(650,108,15,true);
    if(three){
      command(10,272);caret(28,272,false);
      command(650,127,'git branch',15,true);branches(650,146);
      prompt(650,253);command(650,272);caret(668,272,false);
      box(640,355,640,1,line);
      header(640,356,640,true);prompt(650,430);command(650,449);caret(668,449);
    }else{
      command(10,272,'git status --short');
      command(650,127,'git status --short',15,true);
      if(done){
        status(10,291);status(650,146);box(640,190,640,1,panel);
        prompt(650,234);command(650,253);caret(668,253);
      }else{caret(190,272,false);caret(830,127)}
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

  function preview(x,y,hover=false) {
    cells('>',x,y,15,'#ff3d52');cells('Orbit',x+27,y);
    cells('/  color study',x+99,y,15,'#a09ab8');
    spectrum(x,y+27);
    cells('√',x,y+243,15,'#5ce0a3');cells('Preview ready',x+27,y+243);
    cells(url,x,y+262);
    if(hover)box(x,y+270,315,1,accent);
  }

  function live(name) {
    if(name==='alt'){
      preview(18,62);caret(0,363);return;
    }
    const marked=name==='bookmark';
    prompt(10,78,15,true);command(10,97,'git status --short',15,true);status(10,115);
    box(0,160,1280,1,panel);
    if(marked){
      box(0,160,1280,90,selection);
      icon('bookmark',1228,179,13,accent);
      pill(574,50,132,36,5,'#292929');label('Block bookmarked',640,68,12,ink,400,'center');
    }
    prompt(10,205);command(10,224,'.\\live.ps1');
    if(name==='pre'){caret(118,224);return}
    box(0,249,1280,1,panel);prompt(10,294,15,false,true);command(10,313);caret(28,313);
  }

  function cover(hover) {
    tabs(2,0,false,true);
    files(true,true);
    box(251,35,514,643,panel);
    header(251,35,514,false);header(765,35,515,true);
    prompt(261,108,15,true);command(261,127,'git status --short',15,true);status(261,146);
    prompt(261,234);command(261,253,'git branch');branches(261,272);
    prompt(261,380);command(261,399);caret(279,399,false);
    prompt(775,108);command(775,127,'.\\preview.ps1');
    preview(793,164,hover);
    box(765,471,515,1,panel);
    prompt(775,516);command(775,535);caret(793,535);
    box(251,678,1029,1,panel);
    for(const [x,w,id,text] of [[263,61,'folder','Orbit'],[332,133,'git-branch-02','feature/pulse •2'],[473,98,'powershell','PowerShell'],[1153,115,'layers','2 panes · 15pt']]){
      const last=x>1000;
      pill(x+.5,685.5,w-1,20,4,'#121212',line);
      icon(id,x+12,695.5,16,last?gray:ink);
      label(text,x+23,697,13.5,last?gray:ink,last?400:600);
    }
    if(hover){
      pill(773.5,650.5,253,23,12,'#101010',line);
      cells(url,785,663,11);
    }
  }

  const pages=['Appearance','Sidebar','Bottom Bar','Features','Keyboard Shortcuts','Configuration'];
  const symbols=['layers','layout-left','terminal','settings','bookmark','folder'];
  const subtitles=['Colors, typography, panes and tabs','Panel layout and explorer sections','Context and status chips','Sessions, scrolling and clipboard behavior','Key bindings by action'];
  const cursor=['Cursor style','Shape of the terminal cursor',['Block','Beam','Underline']];
  const blink=['Blinking cursor','Blink while waiting for input',true];
  const appearance=[
    ['Theme','Terminal and interface colors',['Dark','Light']],
    ['Minimum text contrast','Boost low-contrast terminal text',['Off','Normal','High']],
    ['Terminal font','Cycle through installed font families','JetBrainsMono NFM'],
    ['Font size','Terminal text size in points',17],
    ['Line height','Multiplier for line spacing',1.25],
    cursor,blink,['Compact mode','Reduce block padding',false]
  ];
  const sidebar=[
    ['Enable sidebar','Allow the sidebar to open',true],
    ['Open on startup','Start with the sidebar expanded',false],
    ['Sidebar position','Dock the sidebar to an edge',['Left','Right']],
    ['Sidebar width','Panel width in pixels',251],
    ['Files explorer','Show files and folders',true]
  ];
  const options=[
    ['Default shell','Cycle through detected shells','Auto (default)'],
    ['New session directory','Choose where sessions start',['Home','Previous']],
    ['New tab placement','Insert new tabs at this position',['End','After current']],
    ['Scrollback lines','History retained per session',10000],
    ['Mouse wheel scroll lines','Lines per wheel step',3]
  ];
  const shortcuts=[
    ['New tab','Tabs','Ctrl Shift T',104],['Reopen closed session','Tabs','Ctrl Alt T',90],
    ['Close pane or tab','Tabs','Ctrl Shift W',104],['Next tab','Tabs','Ctrl Tab / Ctrl PageDown',188],
    ['Previous tab','Tabs','Ctrl Shift Tab / Ctrl PageUp',216]
  ];

  function settings(name){
    const light=name==='paper', search=name==='searched', swapped=name==='rightdock', more=name==='morechips';
    const page={dock:1,rightdock:1,chips:2,morechips:2,options:3,shortcuts:4}[name]||0;
    const fg=light?'#151515':ink, sub=light?'#424242':gray, edge=light?'#dbdbdb':line;
    const base=light?'#f3f3f3':'#121212', face=light?'#e7e7e7':panel, hot=light?'#b81426':accent;
    const rows=search?[cursor,[blink[0],blink[1],false]]:[
      appearance,sidebar,[
        ['Clock chip','Display the local time',false],
        ['12-hour clock format','Use AM and PM',more],
        ['Pane & font info chip','Show pane count and text size',more]
      ],options,shortcuts
    ][page];

    function button(x,y,w,text,active=false){
      const fill=active?(light&&y===131?'#a31424':hot):face;
      pill(x+.5,y-12.5,w-1,25,5,fill,active?fill:edge);
      label(text,x+w/2,y,12,active?'white':fg,600,'center');
    }

    if(light)box(0,0,1280,712,'white');
    tabs(2,1,false,false,light);
    box(231,35,1,677,light?'#eee':panel);
    pill(14.5,48.5,203,29,6,base,search?hot:edge);
    label(search?'cursor':'Search settings...',23,64,12,search?fg:sub);
    if(search){
      box(57,55,1,12,ink);
      icon('x-close',203,64,9);
    }
    pages.forEach((title,i)=>{
      const current=page===i&&!search,y=109+38*i;
      if(current){
        pill(9,y-17,214,34,6,light?'#f5eaea':'#640f19');
        pill(9,y-11,3,22,1,hot);
      }
      icon(symbols[i],26,y,14,current?fg:sub);
      label(title,40,y,12,current?fg:sub,current?600:400);
    });
    label(search?'Search Results':pages[page],260,63,18,fg,600);
    label(search?'2 matches across settings and shortcuts':subtitles[page],260,85,12,sub);
    if(page!==4)button(916,61,104,search?'Clear search':'Reset section');
    box(260,102,760,1,edge);
    rows.forEach(([title,desc,value,width=190],i)=>{
      const y=(page===2?531:131)+i*50;
      if((light||name==='dock')&&i===0||swapped&&i===2||more&&i===2)pill(250,y-23,780,46,6,base);
      box(260,y+24,760,1,light?'#ddd':line);
      label(title,260,y-8,13,fg,600);
      label(desc,260,y+9,12,sub);
      if(Array.isArray(value)){
        const w=value.length===2?92:70;
        const selected=(light&&i===0||swapped&&i===2)?1:0;
        value.forEach((v,j)=>button(1020-(value.length-j)*w,y,w,v,j===selected));
      }else if(typeof value==='boolean'){
        pill(980,y-11,40,22,11,value?(more&&i===2?'#ed4657':hot):'#2b2b2b');
        pill(value?1001:983,y-8,16,16,8,value?'white':'#e5e5e5');
      }else if(typeof value==='number'){
        button(896,y,28,'-');button(992,y,28,'+');
        const units=value===251?' px':value===17?' pt':'';
        label(value+units,958,y,12,fg,600,'center');
      }else button(1020-width,y,width,value);
    });
    box(1276,67,3,435,sub);
  }

  return function drawTerminal(name) {
    layer(()=>{
      c.letterSpacing='0px';
      c.fontKerning='none';
      c.textRendering='geometricPrecision';
      box(0,0,1280,712,bg);
      switch(name){
        case 'status': case 'diff': case 'selected': case 'block':
        case 'find': case 'launcher': case 'worktrees': return blocks(name);
        case 'one': case 'two': case 'three': case 'pairtype': case 'pairdone': return panes(name);
        case 'files': case 'tree': tabs(1,0,false,true);return files(name==='tree');
        case 'cover': case 'url': return cover(name==='url');
        case 'alt': case 'pre': case 'restore': case 'bookmark': return live(name);
        case 'dark': case 'paper': case 'searched': case 'dock': case 'rightdock':
        case 'chips': case 'morechips': case 'options': case 'shortcuts': return settings(name);
        default: throw new Error('Unknown terminal state '+name);
      }
    });
  };
})();
