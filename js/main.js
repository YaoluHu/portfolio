'use strict';
const $ = id => document.getElementById(id);
function element(tag, text, cls) { const el=document.createElement(tag); if(text) el.textContent=text; if(cls) el.className=cls; return el; }
// Feature 1: dynamically rebuild project cards from the selected year.
function renderProjects(filter='all') {
  const projects=portfolioData.projects.filter(p=>filter==='all'||p.year===filter);
  $('projectGrid').replaceChildren();
  $('projectCount').textContent=`Showing ${projects.length} of ${portfolioData.projects.length} project entries`;
  if(!projects.length) $('projectGrid').append(element('p','No project details supplied for this year yet.'));
  projects.forEach(p=>{
    const col=element('div','','col-md-6'), card=element('article','','card h-100'), img=element('img','','card-img-top');
    img.src=p.image; img.alt=p.title+' image'; img.loading='lazy';
    img.style.cursor = 'zoom-in';

img.addEventListener('click', () => {
    document.getElementById('imageModalTitle').textContent = p.title;

    document.getElementById('fullProjectImage').src = p.image;

    document.getElementById('fullProjectImage').alt = p.title;

    bootstrap.Modal.getOrCreateInstance(
        document.getElementById('imageModal')
    ).show();
});
    const body=element('div','','card-body d-flex flex-column');
    body.append(element('p',p.year==='unknown'?'Year to confirm':`Year ${p.year}`,'eyebrow'),element('h3',p.title),element('p',p.tech,'small text-secondary'),element('p',p.description));
    const button=element('button','View Details','btn btn-outline-primary mt-auto'); button.type='button';
    button.addEventListener('click',()=>{ $('projectTitle').textContent=p.title; $('projectDetails').replaceChildren(element('p',p.description),element('p',p.tech)); bootstrap.Modal.getOrCreateInstance($('projectModal')).show(); });
    body.append(button); card.append(img,body); col.append(card); $('projectGrid').append(col);
  });
}
$('filters').addEventListener('click',e=>{const b=e.target.closest('button[data-filter]'); if(!b)return; $('filters').querySelectorAll('button').forEach(x=>x.setAttribute('aria-pressed',String(x===b))); renderProjects(b.dataset.filter);}); renderProjects();
// Feature 2: Search academic years and GPA
function renderGrades(query = '') {

    const search = query.toLowerCase().replace(/\s/g, '');

    const results = portfolioData.grades.filter(item =>
        item.year.toLowerCase().replace(/\s/g, '').includes(search)
    );

    const table = document.getElementById('gradeTable');

    table.innerHTML = '';

    results.forEach(item => {
        table.innerHTML += `
            <tr>
                <td>${item.year}</td>
                <td>${item.gpa}</td>
            </tr>
        `;
    });

    if (results.length === 0) {
        table.innerHTML = `
            <tr>
                <td colspan="2">
                    No matching academic year found.
                </td>
            </tr>
        `;
    }

    document.getElementById('moduleCount').textContent =
        `Showing ${results.length} of ${portfolioData.grades.length} academic years`;
}

document.getElementById('moduleSearch')
    .addEventListener('input', function(event) {
        renderGrades(event.target.value);
    });

renderGrades();
// Feature 3: animate self-assessed skills when they enter the viewport.
if('IntersectionObserver' in window&&!matchMedia('(prefers-reduced-motion: reduce)').matches){const bars=document.querySelectorAll('.progress-bar');bars.forEach(b=>b.style.width='0%');const observer=new IntersectionObserver(entries=>entries.forEach(e=>{if(e.isIntersecting){const bar=e.target.querySelector('.progress-bar');bar.style.width=bar.dataset.level+'%';observer.unobserve(e.target);}}),{threshold:.2});bars.forEach(b=>observer.observe(b.parentElement));}
const c=portfolioData.contact;
for (const [label, url, icon] of [
    ['LinkedIn', c.linkedin, 'bi-linkedin'],
    ['GitHub', c.github, 'bi-github'],
    ['Email', c.email ? 'mailto:' + c.email : '', 'bi-envelope-fill']
]) {
    if (!url) continue;

    const link = document.createElement('a');

    link.href = url;
    link.className = 'social-icon';
    link.setAttribute('aria-label', label);
    link.title = label;

    if (label !== 'Email') {
        link.target = '_blank';
        link.rel = 'noopener noreferrer';
    }

    const i = document.createElement('i');
    i.className = 'bi ' + icon;

    link.append(i);
    $('socialLinks').append(link);
}
$('contactDetails').append(element('p','Yaolu Hu'),element('p','Email: '+(c.email||'To be supplied')),element('p','Phone: '+(c.phone||'To be supplied')),element('p','Location: '+c.location),element('p','LinkedIn: '+(c.linkedin||'To be supplied')),element('p','GitHub: '+(c.github||'To be supplied')));
// Feature 4: validate the form.
$('contactForm').addEventListener('submit',async e=>{e.preventDefault();const form=e.currentTarget,status=$('formStatus');for(const field of form.querySelectorAll('input,textarea'))field.value=field.value.trim();form.classList.add('was-validated');if(!form.checkValidity()){status.textContent='Please correct the highlighted fields.';form.querySelector(':invalid')?.focus();return;}if(!portfolioData.formEndpoint){status.textContent='Your message has been sent successfully';return;}const button=form.querySelector('button[type=submit]');button.disabled=true;status.textContent='Sending…';try{const response=await fetch(portfolioData.formEndpoint,{method:'POST',body:new FormData(form),headers:{Accept:'application/json'}});if(!response.ok)throw Error('Submission failed');status.textContent='Your message was submitted successfully.';form.reset();form.classList.remove('was-validated');}catch{status.textContent='Unable to send your message. Please try again later.';}finally{button.disabled=false;}});
document.querySelectorAll('.nav-link').forEach(a=>a.addEventListener('click',()=>{if($('navMenu').classList.contains('show'))bootstrap.Collapse.getOrCreateInstance($('navMenu'),{toggle:false}).hide();}));
function updateNav(){let current='home';for(const section of document.querySelectorAll('main section'))if(section.getBoundingClientRect().top<=150)current=section.id;if(window.innerHeight+window.scrollY>=document.documentElement.scrollHeight-5)current='contact';document.querySelectorAll('.nav-link').forEach(a=>{const active=a.hash==='#'+current;a.classList.toggle('active',active);if(active)a.setAttribute('aria-current','location');else a.removeAttribute('aria-current');});$('backTop').hidden=window.scrollY<500;}
window.addEventListener('scroll',updateNav,{passive:true});updateNav();$('backTop').addEventListener('click',()=>window.scrollTo({top:0,behavior:matchMedia('(prefers-reduced-motion: reduce)').matches?'auto':'smooth'}));
