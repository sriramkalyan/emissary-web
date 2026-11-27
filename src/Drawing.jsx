import { useEffect, useRef } from 'react';

const shapes = {
  book: 'M3 4c4-1 7 0 9 2 2-2 5-3 9-2v14c-4-1-7 0-9 2-2-2-5-3-9-2z M12 6v14',
  terminal: 'M3 5h18v14H3z M6 9l3 3-3 3 M12 15h5',
  bolt: 'M13 2 4 14h7l-1 8 10-13h-7z',
  graph: 'M3 10h4v4H3z M16 3h5v5h-5z M16 16h5v5h-5z M7 12h3q2 0 2-2V7q0-1 2-1h2 M10 12q2 0 2 2v3q0 1.5 2 1.5h2',
  layers: 'M2 8l10-5 10 5-10 5z M2 12l10 5 10-5 M2 16l10 5 10-5',
  pause: 'M8 5h2v14H8z M14 5h2v14h-2z',
  wave: 'M2 12h4l3-7 5 14 3-7h5',
  branch: 'M6 3a2 2 0 1 0 .1 0z M18 5a2 2 0 1 0 .1 0z M6 17a2 2 0 1 0 .1 0z M6 7v10 M6 15q0-4 6-4t6-2',
  tool: 'M14 4a6 6 0 0 0-7 8L3 17a2 2 0 0 0 4 4l5-6a6 6 0 0 0 7-8l-3 3-3-1-1-2z',
  database: 'M3 6c0-5 18-5 18 0s-18 5-18 0z M3 6v11c0 5 18 5 18 0V6 M3 12c0 5 18 5 18 0',
  code: 'M8 6l-6 6 6 6 M16 6l6 6-6 6 M14 4l-4 16',
  compare:'M3 7h15l-4-4 M21 17H6l4 4',
  search: 'M16 10a6.5 6.5 0 1 1-13 0 6.5 6.5 0 0 1 13 0z M15 15l6 6',
  copy: 'M8 8h12v13H8z M16 5V3H3v13h2',
  check:'M3 12l6 6L21 5', right:'M4 12h15 M13 5l7 7-7 7', left:'M20 12H5 M11 5l-7 7 7 7',
  chevron:'M9 5l7 7-7 7', external:'M6 17 18 5 M7 5h11v11',
  close:'M5 5l14 14 M19 5 5 19', menu:'M3 5h18 M3 12h18 M3 19h18',
  cube:'M12 2 3 7v10l9 5 9-5V7z M3 7l9 5 9-5 M12 12v10',
  compass:'M12 2a10 10 0 1 0 .1 0z M16 8l-3 6-6 3 3-6z',
  grid:'M3 3h7v7H3z M14 3h7v7h-7z M3 14h7v7H3z M14 14h7v7h-7z',
  folder:'M2 6h7l2 3h11v11H2z',
};
export function Icon({ name, size = 18 }) {
  const ref = useRef(null);
  useEffect(() => {
    const el = ref.current;
    const ctx = el.getContext('2d');
    if (!ctx) return;
    el.width = el.height = size * 3;
    ctx.scale(size * 3 / 24, size * 3 / 24);
    ctx.lineWidth = 1.7;
    ctx.lineJoin = ctx.lineCap = 'round';
    ctx.strokeStyle = '#fff';
    ctx.stroke(new Path2D(shapes[name]));
    el.parentElement.style.setProperty('--glyph', 'url(' + el.toDataURL() + ')');
  }, [name, size]);
  return <span className="glyph" style={{width:size,height:size}} aria-hidden="true"><canvas ref={ref} hidden /></span>;
}

function paintPlate(ctx) {
  const point = (u,v,h=0) => [178 + (u-v)*91, 153 + (u+v)*37 - h];
  const poly = (points, fill, stroke='#704939', width=1) => {
    ctx.beginPath(); points.forEach(([a,b],i)=>i?ctx.lineTo(a,b):ctx.moveTo(a,b)); ctx.closePath();
    if(fill){ctx.fillStyle=fill;ctx.fill();} if(stroke){ctx.lineWidth=width;ctx.strokeStyle=stroke;ctx.stroke();}
  };
  const line = (a,b, color='#795240', width=1) => {
    ctx.beginPath();ctx.moveTo(...a);ctx.lineTo(...b);ctx.strokeStyle=color;ctx.lineWidth=width;ctx.stroke();
  };
  const colors=[['#dd875f','#b75d3b','#c16c47'],['#efb38c','#c98460','#db9570'],['#f9dfbf','#ce9169','#e1aa81']];
  const circle=(x,y,r,fill)=>{ctx.fillStyle=fill;ctx.beginPath();ctx.arc(x,y,r,0,Math.PI*2);ctx.fill();};
  const s=.94;
  function slab(h,palette){
    const top=[point(-s,-s,h),point(s,-s,h),point(s,s,h),point(-s,s,h)];
    const [back,right,front,left]=top;
    poly([left,front,point(s,s,h-6),point(-s,s,h-6)],palette[1]);
    poly([front,right,point(s,-s,h-6),point(s,s,h-6)],palette[2]);
    poly(top,palette[0]);
    for(let k=-.8;k<s;k+=.2){
      line(point(k,-s,h),point(k,s,h),'rgba(129,75,50,.24)',.6);
      line(point(-s,k,h),point(s,k,h),'rgba(129,75,50,.24)',.6);
    }
    for(let k=-s+.025;k<s;k+=.047)line(point(k,s,h-1),point(k+.025,s,h-5),'rgba(84,47,32,.48)',.55);
    for(const [u,v] of [[-.79,-.79],[.79,-.79],[-.79,.79],[.79,.79]]){
      const [x,y]=point(u,v,h); ctx.beginPath();ctx.ellipse(x,y,2.6,1.25,0,0,Math.PI*2);ctx.strokeStyle='#785139';ctx.lineWidth=.8;ctx.stroke();
    }
    return top;
  }
  const elevations=[-26,13,52];
  elevations.forEach((h,i)=>{
    slab(h,colors[i]);
    if(i<2){
      ctx.setLineDash([2.8,3]);
      for(const u of [-.79,.79])for(const v of [-.79,.79])line(point(u,v,h),point(u,v,h+39),'#9b6448',.8);
      ctx.setLineDash([]);
    }
  });
  const nodes=[[-.61,.54],[-.61,-.18],[.17,.54],[.17,-.18],[.64,-.61]];
  const graphColor='#573b2c';
  for(const [a,b] of [[0,1],[0,2],[1,3],[2,3]])line(point(...nodes[a],52),point(...nodes[b],52),graphColor,1.8);
  line(point(...nodes[3],52),point(.64,-.18,52),graphColor,1.8);
  line(point(.64,-.18,52),point(...nodes[4],52),graphColor,1.8);
  nodes.forEach(([u,v],i)=>{
    const r=i===4?.105:.081,h=56;
    const face=[point(u-r,v-r,h),point(u+r,v-r,h),point(u+r,v+r,h),point(u-r,v+r,h)];
    const bottom=face.map(([x,y])=>[x,y+4]); poly([face[1],face[2],face[3],bottom[3],bottom[2],bottom[1]],'#935232');
    poly(face,i===4?'#bd4b28':'#fff0d4',graphColor,1.1);
  });
  // A numbered leader for each checkpoint, ordered from oldest to newest.
  for(const [i,h] of elevations.entries()){
    const from=point(.94,-.47,h);const x=from[0], y=from[1];
    line([x,y],[x+13,y+6],'#956e56',.9);line([x+13,y+6],[343,y+6],'#956e56',.9);
    circle(x,y,1.6,'#774930');ctx.font='10px Consolas, monospace';ctx.fillStyle='#624333';ctx.fillText('S'+i,347,y+9);
  }
}
export function CheckpointFigure() {
  const ref = useRef(null);
  useEffect(()=> {
    const el=ref.current, ctx=el.getContext('2d');
    if (!ctx) return;
    ctx.setTransform(2,0,0,2,0,0);ctx.clearRect(0,0,370,262);paintPlate(ctx);
  },[]);
  return <figure className="plate"><div className="plate-canvas"><canvas ref={ref} width="740" height="524" role="img" aria-label="Three checkpoint layers, S0 through S2. Connected nodes on the latest layer represent a workflow step." /></div><figcaption><span>FIG. 01</span> Checkpoint layers</figcaption></figure>;
}