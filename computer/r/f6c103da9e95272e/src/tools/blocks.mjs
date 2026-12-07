import fs from 'node:fs';
import { gzipSync } from 'node:zlib';
import { labs, defaults } from '../site-assets/course-labs.mjs';

export const escape = value => String(value).replaceAll('&', '&amp;').replaceAll('<', '&lt;').replaceAll('>', '&gt;').replaceAll('"', '&quot;');
const systemTemplate = fs.readFileSync(new URL('./templates/system.html', import.meta.url), 'utf8');
const board = ['machine/m2/board.mjs', 'machine/m2/board.wasm'];
const net = ['netsim/network.mjs', 'netsim/network.wasm'];
const modes = {
  board: ['裸机 C 程序', '输入小写 a，缩短执行步数，就能找到串口第一次写出大写 A 的时刻。', [...board, 'machine/m2/bare.bin']],
  kernel: ['内核与用户任务', '沿定时器、异常和系统调用的记录，可以看到哪项任务接过了 CPU。', [...board, 'kernel/kernel.bin']],
  network: ['两条链路与一个路由器', '默认配置下，对端收到消息后会回送。指定丢弃第一个 IPv4 包，可以看到轨迹在哪一跳中断。', net],
  echo: ['两台机器之间的回声', '从两端用户程序收到的字节往前追，可以看见网卡、路由器和内核分别接手的时刻。', [...board, ...net, 'kernel/kernel.bin']]
};
const groups = {
  '计算机组成 · 两代仿真板': ['machine/m2/board.cpp','machine/m2/board.mjs','machine/m2/bare.c','machine/m2/start.S','machine/m2/build.sh','site-assets/machine-core.mjs','machine/rv32-m1.cpp'],
  '操作系统 · 运行在 RV32 上的客体': ['kernel/boot.S','kernel/kernel.c','kernel/user.c','kernel/net.c','kernel/link.ld','kernel/board.h','kernel/build.py'],
  '网络 · 离散事件与模型端点': ['netsim/net.cpp','netsim/network.mjs','netsim/cli.cpp','netsim/build.sh'],
  '联合运行与验证': ['scenarios/systems.mjs','scenarios/trace.mjs','scenarios/run.mjs','kernel/verify.mjs','tests/qemu-boot.py','tests/qemu-isa.py','tests/system.test.mjs']
};
export const archiveName = 'computer-systems-course.zip';

export function sources(prefix) {
  const sections = Object.entries(groups).map(([title, paths]) => {
    const links = paths.map(path => '<li><a href="'+prefix+'/src/'+path+'">'+path+'</a></li>').join('');
    return '<details><summary>'+title+'</summary><ul>'+links+'</ul></details>';
  });
  return '<div class="source-actions"><a class="book-action" href="'+prefix+'/'+archiveName+'" download>下载完整源码与客体镜像</a><code>'+prefix.split('/').pop()+'</code></div>\n\n<div class="source-tree">'+sections.join('')+'</div>';
}

function numberField(name, label, value, min, max) {
  return '<label><span>'+label+'</span><input name="'+name+'" type="number" inputmode="numeric" min="'+min+'" max="'+max+'" step="1" value="'+value+'" required></label>';
}

export function systemBlock(mode) {
  if (!Object.hasOwn(modes, mode)) throw Error('未知整机实验 '+mode);
  const [title, intro, dependencies] = modes[mode];
  const paths = ['scenarios/worker.mjs','scenarios/systems.mjs','scenarios/trace.mjs', ...dependencies];
  const size = (paths.reduce((total, p) => total + gzipSync(fs.readFileSync(p)).length, 0)/1024).toFixed(1);
  let fields;
  if (mode === 'network' || mode === 'echo') {
    fields = '<label class="sys-wide"><span>发送消息（UTF-8，最多 96 字节）</span><input name="message" value="hello" maxlength="96" required autocomplete="off" spellcheck="false" dir="auto"></label>' +
      numberField('bandwidthMbps','带宽（Mbit/s）',10,1,100) + numberField('delayUs','单向传播时延（µs）',50,0,1000) +
      numberField('queueCapacity','每方向队列容量（帧）',8,1,16) + numberField('backgroundFrames','竞争流量（帧）',0,0,16) +
      numberField('dropNthIPv4','指定丢弃第几个 IPv4 包（0 关闭）',0,0,8);
  } else {
    const bare = mode === 'board';
    fields = '<label><span>输入一个可打印 ASCII 字符</span><input name="message" value="'+(bare?'a':'A')+'" maxlength="1" required autocomplete="off" autocapitalize="off" spellcheck="false"></label>' +
      numberField('steps','从复位开始执行的步数',bare?300:12000,1,bare?20000:100000);
  }
  const values = {mode,title,intro,size,fields};
  return systemTemplate.trim().replace(/\{(\w+)\}/g, (_, key) => values[key]);
}

export function modelBlock(id) {
  if (!Object.hasOwn(labs, id)) throw Error('未知局部模型 '+id);
  const model = labs[id], {head, rows, summary} = model.run(defaults(id));
  const fields = model.fields.map(({label,key,value,options}) => {
    const input = options ? '<select name="'+escape(key)+'">'+options.map(v=>'<option'+(v===value?' selected':'')+'>'+escape(v)+'</option>').join('')+'</select>'
      : '<input name="'+escape(key)+'" value="'+escape(value)+'" maxlength="360" autocomplete="off" spellcheck="false">';
    return '<label>'+escape(label)+input+'</label>';
  }).join('');
  const headers = head.map(v=>'<th scope="col">'+escape(v)+'</th>').join('');
  const body = rows.map(row=>'<tr>'+row.map(v=>'<td>'+escape(v)+'</td>').join('')+'</tr>').join('');
  const disk = id === 'disk' ? '<div class="course-disk"><button type="button" data-disk-save>导出这次断电后的镜像</button><label>重新挂载 .csf 镜像<input type="file" accept=".csf,application/octet-stream"></label><p role="status" data-disk-result></p></div>' : '';
  return '<section class="course-lab" data-course="'+id+'" aria-label="'+escape(model.title)+'"><div class="course-lab-title">'+escape(model.title)+'</div><form><div class="course-fields">'+fields+'</div><button type="submit">运行并核对</button></form><output aria-live="polite">'+escape(summary)+'</output><p role="alert" data-course-error></p><div class="course-table" tabindex="0" role="region" aria-label="实验步骤，可横向滚动"><table><thead><tr>'+headers+'</tr></thead><tbody>'+body+'</tbody></table></div>'+disk+'</section>';
}

export function byteBlock() {
  const bits = Array.from({length:8}, (_, n) => {
    const i = 7-n, value = (65>>i)&1;
    return '<button type="button" data-bit="'+i+'" aria-label="切换第 '+i+' 位，权值 '+(2**i)+'" aria-pressed="'+Boolean(value)+'"><b>'+value+'</b><small>2<sup>'+i+'</sup></small></button>';
  });
  return '<section class="byte-board" data-byte-lab data-value="65" aria-label="八位字节交互实验"><div class="bus-head"><strong>字节观察台</strong><label>输入字符 <input value="A" maxlength="1" autocomplete="off" spellcheck="false" aria-label="输入 ASCII 字符"></label></div><div class="bus-main"><div class="bus-bits">'+bits.join('')+'</div><p class="bus-hint">点击一个位，观察字符和数值同时改变。</p></div><div class="bus-out" aria-live="polite"><div><small>十进制</small><output data-decimal>65</output></div><div><small>十六进制</small><output data-hex>0x41</output></div><div><small>ASCII</small><output data-terminal>A</output></div></div><div class="bus-error" data-error role="status"></div></section>';
}
