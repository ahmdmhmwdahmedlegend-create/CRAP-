const $ = (id) => document.getElementById(id);

const contrast = { color: true, scale: true, weight: true };
let unified = true;
let aligned = true;

function setPressed(button, on) {
  button.setAttribute('aria-pressed', on);
}

// Theme management
function applyTheme(theme) {
  const isDark = theme === 'dark';
  document.documentElement.dataset.theme = theme;

  const toggle = $('theme-toggle');
  if (toggle) {
    setPressed(toggle, isDark);
    const label = toggle.querySelector('.theme-label');
    if (label) label.textContent = isDark ? 'الوضع النهاري' : 'الوضع الليلي';
  }

  const metaTheme = document.querySelector('meta[name="theme-color"]');
  if (metaTheme) {
    metaTheme.setAttribute('content', isDark ? '#090e18' : '#121a2e');
  }
}

function initTheme() {
  let initial = document.documentElement.dataset.theme;
  if (!initial) {
    initial = window.matchMedia('(prefers-color-scheme: dark)').matches ? 'dark' : 'light';
  }
  applyTheme(initial);

  $('theme-toggle').addEventListener('click', () => {
    const next = document.documentElement.dataset.theme === 'dark' ? 'light' : 'dark';
    applyTheme(next);
    try {
      localStorage.setItem('nasaq-theme', next);
    } catch (e) {}
  });

  window.matchMedia('(prefers-color-scheme: dark)').addEventListener('change', (e) => {
    try {
      if (!localStorage.getItem('nasaq-theme')) {
        applyTheme(e.matches ? 'dark' : 'light');
      }
    } catch (err) {}
  });
}

// Returns the points (out of 25), state and advice for the current spacing
function rateSpacing(pad, group, section) {
  const ratio = group ? `${(section / group).toFixed(1)} أضعاف` : 'كبيرة جدًا';

  if (group >= section) {
    return [0, 'bad', 'المسافة جوه المجموعة قد المسافة بينها وبين التانية أو أكبر، فالعين مش عارفة إيه تبع إيه.'];
  }
  if (section - group < 6) {
    return [8, 'bad', 'الفرق بين المسافتين صغير. خلي المسافة بين المجموعتين الضعف على الأقل.'];
  }
  if (pad < 10) {
    return [12, 'warn', 'الكلام لازق في الحواف. زوّد الحشوة لـ 14px أو أكتر.'];
  }
  if (group > 12) {
    return [15, 'warn', 'عناصر المجموعة الواحدة مفككة. قللها لـ 6px أو أقل.'];
  }
  if (pad >= 14 && group <= 6 && section >= group * 2.5 && section >= 16) {
    return [25, 'good', `ممتاز. النسبة بين المسافتين ${ratio} والمجموعات واضحة.`];
  }
  return [20, 'good', 'كويس. للأفضل: المجموعة 6px أو أقل، والحشوة 14px على الأقل، والفصل 16px على الأقل.'];
}

function render() {
  const pad = Number($('pad').value);
  const group = Number($('group').value);
  const section = Number($('section').value);

  $('pad-value').textContent = `${pad}px`;
  $('group-value').textContent = `${group}px`;
  $('section-value').textContent = `${section}px`;
  $('post').style.padding = `${pad}px`;
  document.querySelector('.post-stack').style.gap = `${group}px`;
  document.querySelector('.post-body').style.gap = `${group}px`;
  document.querySelector('.post-body').style.marginTop = `${section}px`;

  const [spacingPoints, spacingState, advice] = rateSpacing(pad, group, section);
  $('tip').textContent = `${advice} (${spacingPoints} من 25)`;
  $('tip').dataset.state = spacingState;

  for (const button of document.querySelectorAll('[data-contrast]')) {
    const key = button.dataset.contrast;
    setPressed(button, contrast[key]);
    $('offer').classList.toggle(`no-${key}`, !contrast[key]);
  }

  setPressed($('rep-toggle'), unified);
  $('kit').classList.toggle('off', !unified);
  setPressed($('align-toggle'), aligned);
  $('profile').classList.toggle('off', !aligned);

  const contrastPoints = (contrast.color ? 11 : 0) + (contrast.scale ? 7 : 0) + (contrast.weight ? 7 : 0);
  const total = contrastPoints + (unified ? 25 : 0) + (aligned ? 25 : 0) + spacingPoints;

  $('mark-c').dataset.state = contrastPoints === 25 ? 'good' : contrast.color && contrastPoints >= 11 ? 'warn' : 'bad';
  $('mark-r').dataset.state = unified ? 'good' : 'bad';
  $('mark-a').dataset.state = aligned ? 'good' : 'bad';
  $('mark-p').dataset.state = spacingState;

  const issues = [];
  if (!contrast.color) issues.push('تباين الألوان');
  else if (contrastPoints < 25) issues.push('تباين الحجم والوزن');
  if (!unified) issues.push('التكرار');
  if (!aligned) issues.push('المحاذاة');
  if (spacingPoints < 25) issues.push('التقارب');

  const [state, label] =
    total >= 90 ? ['good', 'تصميم متوازن'] :
    total >= 55 ? ['warn', 'مقبول، بس محتاج ضبط'] :
    ['bad', 'تصميم متلخبط'];

  $('scorebar').dataset.state = state;
  $('score').textContent = `${total}%`;
  $('score-label').textContent = label;
  $('score-caption').textContent = issues.length
    ? `راجع: ${issues.join('، ')}.`
    : 'القواعد الأربعة كلها شغالة.';
}

function setAll(good) {
  contrast.color = contrast.scale = contrast.weight = good;
  unified = aligned = good;
  $('pad').value = good ? 18 : 6;
  $('group').value = good ? 4 : 20;
  $('section').value = good ? 20 : 6;
  render();
}

$('hero-toggle').addEventListener('click', () => {
  const off = $('hero-card').classList.toggle('off');
  $('hero-status').textContent = off ? 'نفس الكارت من غير القواعد.' : 'نفس الكارت، والقواعد متطبقة.';
  $('hero-toggle').textContent = off ? 'رجّع القواعد' : 'شيل القواعد';
});

for (const button of document.querySelectorAll('[data-contrast]')) {
  button.addEventListener('click', () => {
    contrast[button.dataset.contrast] = !contrast[button.dataset.contrast];
    render();
  });
}

$('rep-toggle').addEventListener('click', () => { unified = !unified; render(); });
$('align-toggle').addEventListener('click', () => { aligned = !aligned; render(); });
$('grid-toggle').addEventListener('change', (e) => $('profile').classList.toggle('show-grid', e.target.checked));
$('fix-all').addEventListener('click', () => setAll(true));
$('break-all').addEventListener('click', () => setAll(false));

for (const id of ['pad', 'group', 'section']) {
  $(id).addEventListener('input', render);
}

initTheme();
render();