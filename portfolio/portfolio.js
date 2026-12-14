const select = selector => document.querySelector(selector);
const theme = select('#theme');
const dark = matchMedia('(prefers-color-scheme: dark)');
function setTheme(value) {
  document.documentElement.classList.toggle('dark', value);
  theme.setAttribute('aria-pressed', value);
}
setTheme(dark.matches);
theme.hidden = false;
theme.onclick = () => setTheme(!document.documentElement.classList.contains('dark'));

const clock = new Intl.DateTimeFormat('en-US', {timeZone:'Asia/Kolkata', hour:'numeric', minute:'2-digit'});
function updateClock() {
  select('time').textContent = clock.format(new Date());
}
updateClock();
setInterval(updateClock, 10000);

const filters = select('.filters');
filters.hidden = false;
for (const button of filters.children) {
  button.onclick = () => {
    for (const option of filters.children) option.setAttribute('aria-pressed', option === button);
    for (const project of document.querySelectorAll('details')) {
      project.hidden = button !== filters.firstElementChild && project.dataset.area !== button.textContent;
    }
  };
}
const reveal = new IntersectionObserver(entries => {
  for (const entry of entries) {
    if (entry.isIntersecting) {
      entry.target.classList.add('shown');
      reveal.unobserve(entry.target);
    }
  }
});
document.querySelectorAll('.block').forEach(section => reveal.observe(section));

function sculpture() {
  const canvas = select('canvas');
  const ctx = canvas.getContext('2d');
  if (!ctx) return;
  select('figure').hidden = false;
  const play = select('#play');
  const reduced = matchMedia('(prefers-reduced-motion: reduce)');
  let running = !reduced.matches, visible = false, drag = null;
  let angle = 0, frame, last;
  const {sin, cos, PI} = Math;

  // Project a tube along a trefoil. Each ring sits normal to its tangent.
  function point(t) {
    const x = sin(t) + 2*sin(2*t);
    const y = cos(t) - 2*cos(2*t);
    const z = -sin(3*t);
    const u = x*cos(angle) + z*sin(angle);
    const v = z*cos(angle) - x*sin(angle);
    return [u*.94 + y*.34, y*.94 - u*.34, v];
  }
  function draw() {
    const w = canvas.width, h = canvas.height;
    ctx.clearRect(0,0,w,h);
    const colors = getComputedStyle(canvas);
    ctx.strokeStyle = colors.getPropertyValue('--green');
    ctx.fillStyle = colors.getPropertyValue('--paper');
    const size = h/8.1;
    ctx.setTransform(size,0,0,size,w/2,h*.48);
    ctx.lineWidth = Math.max(.014,.7/size);
    const rings = [];
    for (let i=0; i<340; i++) {
      const t = i*2*PI/340;
      const [x,y,z] = point(t);
      const [a,b,c] = point(t+.001);
      const dx=a-x, dy=b-y, dz=c-z;
      const length = Math.hypot(dx,dy,dz);
      const radius = .8+.08*cos(3*t);
      rings.push({x,y,z,radius,tilt:Math.atan2(dy,dx),ratio:Math.abs(dz)/length});
    }
    rings.sort((a,b) => a.z-b.z);
    for (const r of rings) {
      ctx.beginPath();
      ctx.ellipse(r.x,r.y,r.radius*r.ratio,r.radius,r.tilt,0,2*PI);
      ctx.fill();
      ctx.stroke();
    }
    ctx.resetTransform();
  }
  new ResizeObserver(() => {
    const scale = Math.min(devicePixelRatio,2);
    canvas.width = Math.round(canvas.clientWidth*scale);
    canvas.height = Math.round(canvas.clientHeight*scale);
    draw();
  }).observe(canvas);
  function tick(now) {
    angle += Math.min(now-last,50)*.00023;
    last = now;
    draw();
    frame = requestAnimationFrame(tick);
  }
  function sync() {
    cancelAnimationFrame(frame);
    play.textContent = running ? 'Ⅱ' : '▷';
    play.setAttribute('aria-label',running ? 'Pause animation' : 'Play animation');
    if (visible && running && drag === null) {
      last = performance.now();
      frame = requestAnimationFrame(tick);
    }
    draw();
  }
  new IntersectionObserver(([entry]) => {
    visible = entry.isIntersecting;
    sync();
  }).observe(canvas);
  reduced.onchange = () => { running = !reduced.matches; sync(); };
  play.onclick = () => { running = !running; sync(); };
  theme.addEventListener('click',draw);
  canvas.onpointerdown = event => {
    if (!event.isPrimary) return;
    canvas.setPointerCapture(event.pointerId);
    drag = event.clientX;
    sync();
  };
  canvas.onpointermove = event => {
    if (drag === null || !event.isPrimary) return;
    angle += (event.clientX-drag)*.012;
    drag = event.clientX;
    draw();
  };
  canvas.onlostpointercapture = () => { drag = null; sync(); };
  canvas.onkeydown = event => {
    if (!['ArrowLeft','ArrowRight'].includes(event.key)) return;
    event.preventDefault();
    angle += event.key === 'ArrowLeft' ? -.15 : .15;
    draw();
  };
}
sculpture();

const resume = select('#resume');
resume.hidden = false;
resume.onclick = () => window.print();
let restoreProjects = [];
window.addEventListener('beforeprint', () => {
  restoreProjects = Array.from(document.querySelectorAll('details'), project => {
    const {hidden, open} = project;
    project.hidden = false;
    project.open = true;
    return () => Object.assign(project, {hidden, open});
  });
});
window.addEventListener('afterprint', () => restoreProjects.forEach(restore => restore()));
