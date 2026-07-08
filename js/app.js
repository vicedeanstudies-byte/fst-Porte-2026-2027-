const data = window.FST_DATA || { programs: [], departments: [], facilities: [], links: [], engineering: [], schedule: [] };

const $ = (selector) => document.querySelector(selector);
const $$ = (selector) => Array.from(document.querySelectorAll(selector));

const linkEnhancements = {
  'موقع جامعة غرداية': { icon: '🌐', desc: 'المصدر الرسمي للإعلانات والمستجدات الجامعية.' },
  'صفحة فايسبوك الكلية': { icon: '📣', desc: 'متابعة الإعلانات السريعة والبلاغات الخاصة بالكلية.' },
  'البريد الرسمي للكلية': { icon: '✉️', desc: 'للتواصل الإداري وطلب التوضيحات الرسمية.' },
  'فيديو تعريفي من عميد الكلية': { icon: '🎥', desc: 'مشاهدة الفيديو التعريفي المدمج داخل المنصة.' },
  'تحميل دليل الطالب': { icon: '📘', desc: 'تحميل دليل الطالب بصيغة PDF للاطلاع على معلومات التوجيه والحياة الجامعية.' },
  'منصة PROGRES': { icon: '🧭', desc: 'رابط المنصة الرقمية الرسمية ذات الصلة بالتسجيلات والخدمات الجامعية.' }
};

const fieldDescriptions = [
  {
    title: 'علوم وتكنولوجيا',
    en: 'Science and Technology',
    icon: '⚙️',
    featured: true,
    text: 'أكبر ميدان تكوين بالكلية، يبدأ بجذع مشترك ثم يوجه الطالب نحو شعب الهندسة، الطاقات، الري، الهندسة المدنية، الكهروتقني، الكهروميكانيك، الآلية وهندسة الطرائق.'
  },
  {
    title: 'علوم المادة ضمن قسم التعليم المشترك',
    en: 'Material Sciences within Common Core Department',
    icon: '🔬',
    text: 'لا يوجد قسم مستقل لعلوم المادة؛ إذ تندرج مسارات الفيزياء والكيمياء وفيزياء المواد والفيزياء الطاقوية والكيمياء التحليلية ضمن قسم التعليم المشترك.'
  },
  {
    title: 'الرياضيات والإعلام الآلي',
    en: 'Mathematics and Computer Science',
    icon: '💻',
    text: 'تكوين في الرياضيات التطبيقية، البرمجة، تحليل البيانات، الذكاء الاصطناعي والأنظمة الذكية.'
  },
  {
    title: 'تكوين المهندس',
    en: 'Engineering Programs',
    icon: '🎓',
    text: 'مسارات هندسية تطبيقية في الهندسة المدنية، هندسة الطرائق والميكانيك حسب الشروط المعتمدة.'
  }
];

function normalize(text = '') {
  return String(text)
    .toLowerCase()
    .replace(/[أإآ]/g, 'ا')
    .replace(/ة/g, 'ه')
    .replace(/ى/g, 'ي')
    .trim();
}

function renderStats() {
  const statPrograms = $('#statPrograms');
  const statDepartments = $('#statDepartments');
  if (statPrograms) statPrograms.textContent = `${data.programs.length}+`;
  if (statDepartments) statDepartments.textContent = String(data.departments.length).padStart(2, '0');
}

function renderFields() {
  const host = $('#fieldCards');
  if (!host) return;
  host.innerHTML = fieldDescriptions.map((field) => `
    <article class="field-card ${field.featured ? 'feature' : ''}">
      <div class="icon">${field.icon}</div>
      <h3>${field.title}</h3>
      <small>${field.en}</small>
      <p>${field.text}</p>
    </article>
  `).join('');
}

function renderDepartmentPills() {
  const host = $('#departmentQuickButtons');
  if (!host) return;
  host.innerHTML = [
    `<button type="button" class="dept-pill active" data-dept="all">كل التخصصات</button>`,
    ...data.departments.map((dept) => `<button type="button" class="dept-pill" data-dept="${dept.name}">${dept.name}</button>`)
  ].join('');
}

function setDepartmentFilter(value) {
  const select = $('#departmentFilter');
  if (!select) return;
  select.value = value;
  $$('.dept-pill').forEach((btn) => btn.classList.toggle('active', btn.dataset.dept === value));
  renderPrograms();
  document.querySelector('#programs')?.scrollIntoView({ behavior: 'smooth', block: 'start' });
}

function renderDepartments() {
  const host = $('#departmentGrid');
  if (host) {
    host.innerHTML = data.departments.map((dept, index) => `
      <article class="department-card">
        <div class="number">${String(index + 1).padStart(2, '0')}</div>
        <h3>${dept.name}</h3>
        <small>${dept.english}</small>
        <p>${dept.desc}</p>
        <button type="button" class="dept-action" data-dept="${dept.name}">عرض تخصصات هذا القسم</button>
      </article>
    `).join('');
  }

  const select = $('#departmentFilter');
  if (select) {
    select.innerHTML = '<option value="all">كل الأقسام</option>';
    data.departments.forEach((dept) => {
      const option = document.createElement('option');
      option.value = dept.name;
      option.textContent = dept.name;
      select.appendChild(option);
    });
  }
  renderDepartmentPills();
}

function programCard(program) {
  const chips = [...(program.modules || []).slice(0, 3), ...(program.careers || []).slice(0, 1)];
  const professional = program.level.includes('مهني') || program.type === 'مهني';
  return `
    <article class="program-card ${professional ? 'professional' : ''}" tabindex="0" role="button" data-id="${program.id}" aria-label="عرض تفاصيل ${program.title}">
      <div class="program-meta">
        <span class="badge level">${program.level}</span>
        <span class="badge">${program.type || 'أكاديمي'}</span>
        <span class="badge dept-mini">${program.department.replace('قسم ', '')}</span>
      </div>
      <h3>${program.title}</h3>
      <div class="en">${program.english || ''}</div>
      <p>${program.description || ''}</p>
      <div class="chip-row">${chips.map((chip) => `<span class="chip">${chip}</span>`).join('')}</div>
      <span class="card-more">عرض التفاصيل ←</span>
    </article>
  `;
}

function matchesProgram(program, query, department, level) {
  const haystack = normalize([
    program.title,
    program.english,
    program.level,
    program.department,
    program.field,
    program.type,
    program.description,
    ...(program.modules || []),
    ...(program.paths || []),
    ...(program.careers || [])
  ].join(' '));
  const queryOk = !query || haystack.includes(normalize(query));
  const deptOk = department === 'all' || program.department === department;
  const levelOk = level === 'all' || program.level === level;
  return queryOk && deptOk && levelOk;
}

function renderPrograms() {
  const query = $('#searchInput')?.value || '';
  const department = $('#departmentFilter')?.value || 'all';
  const level = $('#levelFilter')?.value || 'all';
  const results = data.programs.filter((program) => matchesProgram(program, query, department, level));
  const count = $('#resultsCount');
  const grid = $('#programGrid');
  if (count) count.textContent = `${results.length} برنامج/تخصص مطابق`;
  if (grid) {
    grid.innerHTML = results.length
      ? results.map(programCard).join('')
      : `<div class="program-card"><h3>لا توجد نتائج</h3><p>جرب كلمة بحث مختلفة أو أعد إظهار كل التخصصات.</p></div>`;
  }
}

function openProgram(id) {
  const program = data.programs.find((item) => item.id === id);
  if (!program) return;
  const modal = $('#programModal');
  $('#modalContent').innerHTML = `
    <div class="modal-hero">
      <div class="program-meta">
        <span class="badge level">${program.level}</span>
        <span class="badge">${program.department}</span>
        <span class="badge">${program.type || 'أكاديمي'}</span>
      </div>
      <h2>${program.title}</h2>
      <p dir="ltr">${program.english || ''}</p>
    </div>
    <div class="modal-body">
      <section class="modal-box" style="grid-column:1/-1">
        <h3>تعريف مختصر</h3>
        <p>${program.description || ''}</p>
      </section>
      <section class="modal-box">
        <h3>أهم المقاييس</h3>
        <ul>${(program.modules || []).map((item) => `<li>${item}</li>`).join('')}</ul>
      </section>
      <section class="modal-box">
        <h3>آفاق التكوين</h3>
        <ul>${(program.paths || []).map((item) => `<li>${item}</li>`).join('')}</ul>
      </section>
      <section class="modal-box" style="grid-column:1/-1">
        <h3>مجالات العمل الممكنة</h3>
        <ul>${(program.careers || []).map((item) => `<li>${item}</li>`).join('')}</ul>
      </section>
    </div>
  `;
  modal.showModal();
}

function renderEngineering() {
  const host = $('#engineeringList');
  if (!host) return;
  host.innerHTML = data.engineering.map((item) => `
    <article class="engineering-item">
      <strong>${item.title}</strong>
      <small>${item.department}</small>
      <p>${item.description || ''}</p>
    </article>
  `).join('');
}

function renderFacilities() {
  const host = $('#facilityGallery');
  if (!host) return;
  host.innerHTML = data.facilities.map((facility) => `
    <article class="facility-card">
      <img src="assets/images/${facility.image}" alt="${facility.title}" loading="lazy">
      <div class="facility-info">
        <h3>${facility.title}</h3>
        <p>${facility.text}</p>
      </div>
    </article>
  `).join('');
}

function renderLinks() {
  const host = $('#linkGrid');
  if (!host) return;
  host.innerHTML = data.links.map((link) => {
    const extra = linkEnhancements[link.label] || { icon: '🔗', desc: 'رابط رسمي مفيد للطالب.' };
    const external = !link.url.startsWith('assets/');
    return `
      <a class="link-card" href="${link.url}" ${external ? 'target="_blank" rel="noopener"' : 'download'}>
        <div class="link-icon">${extra.icon}</div>
        <h3>${link.label}</h3>
        <p>${extra.desc}</p>
        <strong>${link.url.startsWith('mailto:') ? 'إرسال رسالة ←' : link.url.startsWith('assets/') ? 'تحميل الملف ←' : 'فتح الرابط ←'}</strong>
      </a>
    `;
  }).join('');
}

function renderSchedule() {
  const host = $('#scheduleGrid');
  if (!host) return;
  host.innerHTML = data.schedule.map((item, index) => `
    <article class="schedule-card">
      <div class="schedule-num">${String(index + 1).padStart(2, '0')}</div>
      <div>
        <h3>${item.title}</h3>
        <strong>${item.date}</strong>
        <p>${item.text}</p>
      </div>
    </article>
  `).join('');
}

function bindEvents() {
  ['searchInput', 'departmentFilter', 'levelFilter'].forEach((id) => {
    const el = $(`#${id}`);
    if (!el) return;
    el.addEventListener('input', renderPrograms);
    el.addEventListener('change', () => {
      if (id === 'departmentFilter') {
        $$('.dept-pill').forEach((btn) => btn.classList.toggle('active', btn.dataset.dept === el.value));
      }
      renderPrograms();
    });
  });

  $('#resetFilters')?.addEventListener('click', () => {
    $('#searchInput').value = '';
    $('#departmentFilter').value = 'all';
    $('#levelFilter').value = 'all';
    $$('.dept-pill').forEach((btn) => btn.classList.toggle('active', btn.dataset.dept === 'all'));
    renderPrograms();
  });

  $('#departmentQuickButtons')?.addEventListener('click', (event) => {
    const btn = event.target.closest('[data-dept]');
    if (btn) setDepartmentFilter(btn.dataset.dept);
  });

  $('#departmentGrid')?.addEventListener('click', (event) => {
    const btn = event.target.closest('[data-dept]');
    if (btn) setDepartmentFilter(btn.dataset.dept);
  });

  $('#programGrid')?.addEventListener('click', (event) => {
    const card = event.target.closest('.program-card[data-id]');
    if (card) openProgram(card.dataset.id);
  });
  $('#programGrid')?.addEventListener('keydown', (event) => {
    if (event.key !== 'Enter') return;
    const card = event.target.closest('.program-card[data-id]');
    if (card) openProgram(card.dataset.id);
  });
  $('.modal-close')?.addEventListener('click', () => $('#programModal').close());
  $('.nav-toggle')?.addEventListener('click', (event) => {
    const menu = $('#navMenu');
    const isOpen = menu.classList.toggle('open');
    event.currentTarget.setAttribute('aria-expanded', String(isOpen));
  });
  $$('#navMenu a').forEach((link) => link.addEventListener('click', () => $('#navMenu').classList.remove('open')));
}

function init() {
  renderStats();
  renderFields();
  renderDepartments();
  renderPrograms();
  renderEngineering();
  renderFacilities();
  renderLinks();
  renderSchedule();
  bindEvents();
}

init();
