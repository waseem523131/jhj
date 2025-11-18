// العناصر الأساسية
const body = document.body;
const sky = document.getElementById("sky");
const sun = document.getElementById("sun");
const moon = document.getElementById("moon");
const stars = document.getElementById("stars");
const toggle = document.getElementById("toggle-animation");

toggle.addEventListener("click", ()=> {
  body.classList.toggle("pause");
  const pressed = body.classList.contains("pause");
  toggle.setAttribute("aria-pressed", pressed ? "true" : "false");
});

// إنشاء النجوم
function createStars(count=120){
  stars.innerHTML = "";
  for(let i=0;i<count;i++){
    const s=document.createElement("div");
    s.className="star";
    s.style.left = Math.random()*100 + "%";
    s.style.top = Math.random()*90 + "%";
    const size = 1+Math.random()*2;
    s.style.width = s.style.height = size+"px";
    s.style.animationDelay = Math.random()*3+"s";
    s.style.animationDuration = 2+Math.random()*3+"s";
    stars.appendChild(s);
  }
}
createStars(130);

// ===== navigation indicator handling =====
const nav = document.querySelector('.navigation');
const navList = document.querySelector('.navigation ul');
const navItems = document.querySelectorAll('.navigation ul li');
const indicator = document.querySelector('.indicator');

function updateIndicator(targetItem){
  if(!targetItem) return;
  // نحسب موقع العنصر داخل ul مع مراعاة scrollLeft (للتمرير الأفقي)
  const itemLeft = targetItem.offsetLeft;
  const itemWidth = targetItem.offsetWidth;
  // ضع المؤشر بنفس العرض وحركه
  indicator.style.width = itemWidth + "px";
  indicator.style.transform = `translateX(${itemLeft}px)`;
}

// عند الضغط على عنصر من القائمة
navItems.forEach(item => {
  item.addEventListener('click', (e)=>{
    navItems.forEach(i => i.classList.remove('active'));
    item.classList.add('active');
    updateIndicator(item);
    // إذا كان العنصر خارج شاشة التمرير الافقية نمرره للوسط
    item.scrollIntoView({behavior:'smooth', inline:'center'});
  });
});

// ضبط المؤشر للعنصر النشط ابتدائياً (إذا وجد)
const initial = document.querySelector('.navigation ul li.active') || navItems[0];
window.addEventListener('load', ()=> updateIndicator(initial));
window.addEventListener('resize', ()=> updateIndicator(document.querySelector('.navigation ul li.active') || navItems[0]));

// ===== حركة الشمس والقمر (كما في كودك الأصلي) =====
function clamp(v,a,b){ return Math.max(a,Math.min(v,b)); }
function smoothstep(a,b,x){ x = clamp((x - a)/(b - a),0,1); return x*x*(3-2*x); }

function startCycle(){
  const cycleDuration = 25000;
  let startTime = Date.now();

  function animate(){
    if(body.classList.contains("pause")) { requestAnimationFrame(animate); return; }

    const elapsed = (Date.now() - startTime) % cycleDuration;
    const progress = elapsed / cycleDuration; // 0..1

    // القمر - ليل (0 .. 0.5)
    if(progress >= 0 && progress <= 0.5){
      const moonProgress = progress / 0.5;
      const moonLeft = 10 + moonProgress*80;
      const moonTop = 65 - 30*Math.sin(moonProgress*Math.PI);
      moon.style.left = moonLeft+"%";
      moon.style.top = moonTop+"%";
    }

    if(progress >= 0 && progress <= 0.1){
      moon.style.opacity = smoothstep(0,0.1,progress);
    } else if(progress > 0.45 && progress <= 0.5){
      moon.style.opacity = 1 - smoothstep(0.45,0.5,progress);
    } else if(progress < 0 || progress > 0.5){
      moon.style.opacity = 0;
    }

    // النجوم
    if(progress >= 0 && progress <= 0.5){
      stars.style.opacity = 1;
    } else if(progress > 0.5 && progress < 0.55){
      stars.style.opacity = 1 - smoothstep(0.5,0.55,progress);
    } else {
      stars.style.opacity = 0;
    }

    // الشمس (0.45 .. 0.95)
    if(progress >= 0.45 && progress <= 0.95){
      const sunProgress = (progress - 0.45)/0.5;
      const sunLeft = sunProgress*100;
      const sunTop = 55 - 30*Math.sin(sunProgress*Math.PI);
      sun.style.left = sunLeft+"%";
      sun.style.top = sunTop+"%";
    }

    if(progress >= 0.45 && progress <= 0.55){
      sun.style.opacity = smoothstep(0.45,0.55,progress);
    } else if(progress > 0.95){
      sun.style.opacity = 1 - smoothstep(0.95,1,progress);
    } else if(progress < 0.45){
      sun.style.opacity = 0;
    }

    // لون السماء (مكافئ تقريبي)
    const dayColor = [135,206,235];
    const nightColor = [10,18,28];
    const lightFactor = progress < 0.5 ? 0 : Math.sin((progress-0.5)*Math.PI);
    const r = Math.round(dayColor[0]*lightFactor + nightColor[0]*(1-lightFactor));
    const g = Math.round(dayColor[1]*lightFactor + nightColor[1]*(1-lightFactor));
    const b = Math.round(dayColor[2]*lightFactor + nightColor[2]*(1-lightFactor));
    sky.style.background = `rgb(${r},${g},${b})`;

    requestAnimationFrame(animate);
  }
  animate();
}
startCycle();
