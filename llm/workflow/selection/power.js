/* Annual estimated capacity, not observed accelerator inventories.
 * Epoch AI, Data on AI chip users (CC BY 4.0), converted and redrawn.
 * No fetch or external chart libraries are needed for the file:// edition. */
(function labCapacity() {
  const host = document.querySelector('[data-power]');
  if (!host) return;
  const raw = document.getElementById('power-data');
  if (!raw) return;
  const data = JSON.parse(raw.textContent);
  const years = data.years;
  const lastYear = years.at(-1);
  const brief = {
    'Google DeepMind': 'DeepMind',
    'Meta Superintelligence Labs': 'Meta',
    'SpaceXAI': 'xAI',
  };
  const esc = (s) => String(s).replaceAll('&','&amp;').replaceAll('<','&lt;').replaceAll('>','&gt;').replaceAll('"','&quot;');
  const labs = data.series.map((s, i) => ({
    ...s, i, short: brief[s.lab] || s.lab, color: 'var(--pc-' + i + ')',
  }));
  const fmt = (n) => (n / 10000).toFixed(1);
  let unit = 'b300e';
  let selected = -1;
  const source = (url, label) => '<a href="'+esc(url)+'" target="_blank" rel="noopener noreferrer">'+label+'</a>';
  const last = (lab) => lab.points.at(-1)[unit][1];
  const btn = (name, label, key) => '<button type="button" data-pc-'+name+'="'+key+'" aria-pressed="false">'+label+'</button>';
  host.innerHTML = `
    <div class="pc-heading">
      <div><b>实验室可用算力</b><span>截至 ${lastYear} 年末 · 等效单卡数（万张）</span></div>
      <div class="pc-units" role="group" aria-label="单卡等效口径">
        ${btn('unit','B300','b300e')}${btn('unit','H100','h100e')}
      </div>
    </div>
    <div class="pc-chart">
      <svg xmlns="http://www.w3.org/2000/svg" role="img"></svg>
      ${labs.map(l=>'<button type="button" class="pc-name" data-pc-lab="'+l.i+'" style="--pc-lab:'+l.color+'"><span>'+esc(l.short)+'</span><b></b></button>').join('')}
    </div>
    <div class="pc-hint">
      <span>点选机构查看逐年中位数和 90% 区间</span>
      <button type="button" class="pc-all">显示全部</button>
    </div>
    <div class="pc-readout" aria-live="polite" aria-atomic="true"></div>
    <div class="pc-note">包括研发、训练和推理，可含租用。2023 年仅 OpenAI 有估计，其余机构缺数。</div>
    <div class="pc-meta">
      <span>据 ${source(data.sourceUrl,'Epoch AI')} 数据换算与重绘 · ${source(data.license,'CC BY 4.0')}</span>
      <details>
        <summary>换算与来源</summary>
        <div>
          <div>${source(data.csvUrl,'年末原表')} · ${source(data.methodology,'估算方法')} · 更新 ${esc(data.published)} · 查阅 ${esc(data.asOf)}</div>
          <div>折线连接各年末估计中位数。选中后的竖线标出第 5 至第 95 百分位。区间重叠时，不宜据中位数断定谁领先。</div>
          <div>按密集 FP8 理论峰值换算，${source(data.h100Source,'H100 SXM')} 单卡为 1.979 PFLOPS，${source(data.b300Source,'HGX B300')} 单卡为 4.5 PFLOPS。B300 等效数 = H100 等效数 × 1.979 ÷ 4.5。原表对不支持 8 位的设备采用 16 位口径。</div>
          <div>数据覆盖五家实验室。Meta 指 Meta Superintelligence Labs，xAI 在原表中记为 SpaceXAI。等效数不能当作实物卡数、单个模型的训练用量或用户可以得到的吞吐量。</div>
        </div>
      </details>
    </div>`;
  const q = (s) => host.querySelector(s);
  const chart = q('.pc-chart');
  const svg = q('.pc-chart svg');
  const labels = Array.from(host.querySelectorAll('.pc-name'));
  const detail = q('.pc-readout');
  const reset = q('.pc-all');
  function draw() {
    const w = Math.floor(chart.getBoundingClientRect().width);
    if (w < 100) return;
    const narrow = w < 425;
    const h = w > 700 ? 306 : narrow ? 276 : 284;
    const right = narrow ? 116 : w > 620 ? 149 : 136;
    const x0 = narrow ? 28 : 38;
    const x1 = w - right - (narrow ? 18 : 27);
    const y0 = 18, y1 = h-30;
    const x = (yr) => x0 + (yr-years[0])/(lastYear-years[0])*(x1-x0);
    const step = unit==='b300e' ? 20 : 50;
    const ticks = Math.ceil(Math.max(...labs.flatMap(l=>l.points.map(p=>p[unit][l.i===selected ? 2 : 1]))) / (step*10000));
    const y = (n) => y1 - (n / (ticks*step*10000))*(y1-y0);
    const sorted = labs.slice().sort((a,b)=>last(b)-last(a));
    const pos = sorted.map(l=>y(last(l)));
    // A short leader separates close estimates while preserving the actual dot positions.
    for(let k=1;k<pos.length;k++)pos[k]=Math.max(pos[k],pos[k-1]+34);
    pos[pos.length-1]=Math.min(pos.at(-1),y1-1);
    for(let k=pos.length-2;k>=0;k--)pos[k]=Math.min(pos[k],pos[k+1]-34);
    svg.setAttribute('viewBox', '0 0 '+w+' '+h);
    svg.setAttribute('height',h);
    svg.setAttribute('aria-label', years[0]+' 至 '+lastYear+' 年末 '+unit.slice(0,-1).toUpperCase()+' 等效万张，'+sorted.map(l=>l.short+' '+fmt(last(l))).join('，'));
    let html='';
    for(let i=0;i<=ticks;i++){
      const yy=y(i*step*10000);
      html+='<path d="M'+x0+' '+yy+'H'+x1+'" stroke="var(--'+(i?'edge':'strong-edge')+')"/>';
      html+='<text x="'+(x0-8)+'" y="'+(yy+4)+'" text-anchor="end">'+(i*step)+'</text>';
    }
    for(const year of years){
      const xx=x(year);
      html+='<text x="'+xx+'" y="'+(y1+21)+'" text-anchor="middle">'+year+'</text>';
    }
    const order=sorted.filter(l=>l.i!==selected);
    if(selected>=0)order.push(labs[selected]);
    for (const l of order) {
      const priority = selected===l.i;
      const label = labels[l.i];
      const py=pos[sorted.indexOf(l)];
      label.style.top=py+'px';
      label.style.width=right+'px';
      label.style.fontSize=narrow ? '12px' : '13.5px';
      label.querySelector('b').textContent=fmt(last(l));
      label.setAttribute('aria-pressed',String(priority));
      label.title=l.lab+' · '+lastYear+' 年末等效 '+fmt(last(l))+' 万张';
      label.setAttribute('aria-label',label.title+'，切换逐年估计与区间');
      const path=[];
      let whiskers='',dots='';
      for(const point of l.points){
        const [lo,mid,hi]=point[unit];
        const yr=Number(point.date.slice(0,4));
        const xx=x(yr), yy=y(mid);
        path.push(xx+','+yy);
        if(priority) {
          whiskers+='<path d="M'+xx+' '+y(lo)+'V'+y(hi)+' M'+(xx-6)+' '+y(lo)+'h12 M'+(xx-6)+' '+y(hi)+'h12" stroke-width="2" opacity=".64"/>';
        }
        dots+='<circle cx="'+xx+'" cy="'+yy+'" r="'+(priority?5:3.9)+'" stroke="var(--paper)" fill="currentColor" stroke-width="1.4"><title>'+yr+' · '+esc(l.short)+' · '+fmt(mid)+' 万张</title></circle>';
      }
      const dim=selected>=0 && !priority;
      html+='<g data-pc-plot="'+l.i+'" style="color:'+l.color+'" stroke="currentColor" opacity="'+(dim ? .18 : 1)+'" fill="none">';
      html+=whiskers;
      html+='<polyline points="'+path.join(' ')+'" stroke-width="'+(priority?3.4:2.35)+'" stroke-linejoin="round"/>';
      html+='<polyline points="'+path.join(' ')+'" stroke-width="11" stroke="transparent" pointer-events="stroke"/>';
      html+='<path d="M'+x1+' '+y(last(l))+'L'+(w-right-2)+' '+py+'" stroke-width="1.25" opacity=".65"/>'+dots+'</g>';
    }
    svg.innerHTML=html;
  }
  function update(){
    for(const el of host.querySelectorAll('[data-pc-unit]'))el.setAttribute('aria-pressed',String(el.dataset.pcUnit===unit));
    reset.hidden=selected<0;
    detail.hidden=selected<0;
    if(selected>=0){
      const chosen=labs[selected];
      detail.style.setProperty('--pc-lab',chosen.color);
      const cells = years.map(yr=>{
        const row=chosen.points.find(p=>Number(p.date.slice(0,4))===yr);
        if(!row)return '<div><span>'+yr+' 年末</span><b>—</b><span>暂无估计</span></div>';
        const [lo,mid,hi]=row[unit];
        return '<div><span>'+yr+' 年末</span><b>'+fmt(mid)+'</b><span>'+fmt(lo)+'–'+fmt(hi)+'</span></div>';
      }).join('');
      detail.innerHTML='<b>'+esc(chosen.lab)+'</b><span>中位数与 90% 区间 · '+unit.slice(0,-1).toUpperCase()+' 等效万张</span><div class="pc-values">'+cells+'</div>';
    }else detail.replaceChildren();
    draw();
  }
  host.addEventListener('click',(e)=>{
    const target=e.target.closest('[data-pc-lab],[data-pc-plot],[data-pc-unit],.pc-all');
    if(!target)return;
    if(target.dataset.pcUnit)unit=target.dataset.pcUnit;
    else if(target===reset){labels[selected]?.focus({preventScroll:true});selected=-1;}
    else{
      const i=Number(target.dataset.pcLab??target.dataset.pcPlot);
      selected=i===selected?-1:i;
    }
    update();
  });
  if(window.ResizeObserver)new ResizeObserver(draw).observe(chart);
  else window.addEventListener('resize',draw);
  update();
})();
