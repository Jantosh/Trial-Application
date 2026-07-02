const US_STATES = [
  'AL','AK','AZ','AR','CA','CO','CT','DE','FL','GA','HI','ID','IL','IN','IA','KS','KY','LA','ME','MD','MA','MI','MN','MS','MO','MT','NE','NV','NH','NJ','NM','NY','NC','ND','OH','OK','OR','PA','RI','SC','SD','TN','TX','UT','VT','VA','WA','WV','WI','WY','DC'
];

const COUNTRIES = [
  'United States',
  'India',
  'Afghanistan',
  'Albania',
  'Algeria',
  'Andorra',
  'Angola',
  'Antigua and Barbuda',
  'Argentina',
  'Armenia',
  'Australia',
  'Austria',
  'Azerbaijan',
  'Bahamas',
  'Bahrain',
  'Bangladesh',
  'Barbados',
  'Belarus',
  'Belgium',
  'Belize',
  'Benin',
  'Bhutan',
  'Bolivia',
  'Bosnia and Herzegovina',
  'Botswana',
  'Brazil',
  'Brunei',
  'Bulgaria',
  'Burkina Faso',
  'Burundi',
  'Cabo Verde',
  'Cambodia',
  'Cameroon',
  'Canada',
  'Central African Republic',
  'Chad',
  'Chile',
  'China',
  'Colombia',
  'Comoros',
  'Costa Rica',
  'Côte d’Ivoire',
  'Croatia',
  'Cuba',
  'Cyprus',
  'Czechia',
  'Democratic Republic of the Congo',
  'Denmark',
  'Djibouti',
  'Dominica',
  'Dominican Republic',
  'Ecuador',
  'Egypt',
  'El Salvador',
  'Equatorial Guinea',
  'Eritrea',
  'Estonia',
  'Eswatini',
  'Ethiopia',
  'Fiji',
  'Finland',
  'France',
  'Gabon',
  'Gambia',
  'Georgia',
  'Germany',
  'Ghana',
  'Greece',
  'Grenada',
  'Guatemala',
  'Guinea',
  'Guinea-Bissau',
  'Guyana',
  'Haiti',
  'Honduras',
  'Hungary',
  'Iceland',
  'Indonesia',
  'Iran',
  'Iraq',
  'Ireland',
  'Israel',
  'Italy',
  'Jamaica',
  'Japan',
  'Jordan',
  'Kazakhstan',
  'Kenya',
  'Kiribati',
  'Kosovo',
  'Kuwait',
  'Kyrgyzstan',
  'Laos',
  'Latvia',
  'Lebanon',
  'Lesotho',
  'Liberia',
  'Libya',
  'Liechtenstein',
  'Lithuania',
  'Luxembourg',
  'Madagascar',
  'Malawi',
  'Malaysia',
  'Maldives',
  'Mali',
  'Malta',
  'Marshall Islands',
  'Mauritania',
  'Mauritius',
  'Mexico',
  'Micronesia',
  'Moldova',
  'Monaco',
  'Mongolia',
  'Montenegro',
  'Morocco',
  'Mozambique',
  'Myanmar',
  'Namibia',
  'Nauru',
  'Nepal',
  'Netherlands',
  'New Zealand',
  'Nicaragua',
  'Niger',
  'Nigeria',
  'North Korea',
  'North Macedonia',
  'Norway',
  'Oman',
  'Pakistan',
  'Palau',
  'Panama',
  'Papua New Guinea',
  'Paraguay',
  'Peru',
  'Philippines',
  'Poland',
  'Portugal',
  'Qatar',
  'Romania',
  'Russia',
  'Rwanda',
  'Saint Kitts and Nevis',
  'Saint Lucia',
  'Saint Vincent and the Grenadines',
  'Samoa',
  'San Marino',
  'Sao Tome and Principe',
  'Saudi Arabia',
  'Senegal',
  'Serbia',
  'Seychelles',
  'Sierra Leone',
  'Singapore',
  'Slovakia',
  'Slovenia',
  'Solomon Islands',
  'Somalia',
  'South Africa',
  'South Korea',
  'South Sudan',
  'Spain',
  'Sri Lanka',
  'Sudan',
  'Suriname',
  'Sweden',
  'Switzerland',
  'Syria',
  'Taiwan',
  'Tajikistan',
  'Tanzania',
  'Thailand',
  'Timor-Leste',
  'Togo',
  'Tonga',
  'Trinidad and Tobago',
  'Tunisia',
  'Turkey',
  'Turkmenistan',
  'Tuvalu',
  'Uganda',
  'Ukraine',
  'United Arab Emirates',
  'United Kingdom',
  'Uruguay',
  'Uzbekistan',
  'Vanuatu',
  'Vatican City',
  'Venezuela',
  'Vietnam',
  'Yemen',
  'Zambia',
  'Zimbabwe',
];

function blankPerson() {
  return {
    firstName: '',
    lastName: '',
    dl: '',
    dlState: '',
    immStatus: '',
    visaType: '',
    visaEntry: '',
    ssn: '',
    phone: '',
    email: '',
    dob: '',
    birthCountry: '',
    birthState: '',
    address: '',
    employer: '',
    workingSince: '',
    bizType: '',
    role: '',
    primary: [blankBene()],
    contingent: [blankBene()],
  };
}

function blankBene() {
  return { name: '', dob: '', ssn: '', relationship: '', email: '', phone: '', address: '', share: '' };
}

let state = {
  view: location.hash === '#agent' ? 'dashboard' : 'phone-gate',
  phone: '',
  phoneKey: '',
  isReturning: false,
  step: 0,
  applicantType: 'couple',
  husband: blankPerson(),
  wife: blankPerson(),
  submitted: false,
  confirmCode: '',
};

function normalizePhone(p) {
  return (p || '').replace(/\D/g, '');
}

window.addEventListener('hashchange', () => {
  if (location.hash === '#agent') {
    state.view = 'dashboard';
    render();
  }
});

function el(tag, attrs = {}, children = []) {
  const e = document.createElement(tag);
  for (const k in attrs) {
    if (k === 'class') e.className = attrs[k];
    else if (k === 'html') e.innerHTML = attrs[k];
    else if (k.startsWith('on')) e.addEventListener(k.slice(2), attrs[k]);
    else e.setAttribute(k, attrs[k]);
  }
  (Array.isArray(children) ? children : [children]).forEach(c => {
    if (c == null) return;
    e.appendChild(typeof c === 'string' ? document.createTextNode(c) : c);
  });
  return e;
}

function field(labelText, inputEl) {
  return el('div', { class: 'field' }, [el('label', {}, labelText), inputEl]);
}

function textInput(value, onInput, opts = {}) {
  const rawValue = value || '';
  const displayValue = opts.format ? opts.format(rawValue) : rawValue;
  const i = el('input', { type: opts.type || 'text', value: displayValue, placeholder: opts.placeholder || '' });
  if (opts.mono) i.classList.add('mono');
  i.addEventListener('input', e => {
    let next = e.target.value;
    if (opts.numeric || opts.format) {
      next = next.replace(/\D/g, '');
    }
    if (opts.format) {
      const formatted = opts.format(next);
      if (formatted !== e.target.value) {
        e.target.value = formatted;
      }
    }
    onInput(next);
  });
  return i;
}

function formatSSN(value) {
  const digits = (value || '').replace(/\D/g, '').slice(0, 9);
  const part1 = digits.slice(0, 3);
  const part2 = digits.slice(3, 5);
  const part3 = digits.slice(5, 9);
  return [part1, part2, part3].filter(Boolean).join('-');
}

function selectInput(value, options, onInput, placeholder) {
  const s = el('select', {});
  s.appendChild(el('option', { value: '' }, placeholder || 'Select...'));
  options.forEach(o => {
    const opt = el('option', { value: typeof o === 'string' ? o : o.value }, typeof o === 'string' ? o : o.label);
    if ((typeof o === 'string' ? o : o.value) === value) opt.selected = true;
    s.appendChild(opt);
  });
  s.addEventListener('change', e => onInput(e.target.value));
  return s;
}

async function loadSubmission(phoneKey) {
  const res = await fetch('/api/submission/' + encodeURIComponent(phoneKey));
  if (!res.ok) return null;
  return await res.json();
}

async function submitRecord(phoneKey, record) {
  const res = await fetch('/api/submission', {
    method: 'POST',
    headers: { 'Content-Type': 'application/json' },
    body: JSON.stringify({ phoneKey, record }),
  });
  if (!res.ok) {
    const message = await res.text();
    throw new Error(message || 'Submission failed');
  }
  return await res.json();
}

async function loadSubmissions() {
  const res = await fetch('/api/submissions');
  if (!res.ok) return [];
  return await res.json();
}

function masthead(subtitle) {
  return el('div', { class: 'masthead' }, [
    el('div', {}, [
      el('h1', {}, 'Trial Application'),
      el('div', { class: 'sub' }, subtitle || 'Life insurance intake — please complete every field as it appears on your government-issued ID.'),
    ]),
    el('div', { class: 'stamp' }, 'Confidential · Trial App'),
  ]);
}

function stepsFor() {
  const s = [{ key: 'husband', label: state.applicantType === 'couple' ? 'Applicant — Husband' : 'Applicant Details' }];
  if (state.applicantType === 'couple') s.push({ key: 'wife', label: 'Applicant — Wife' });
  s.push({ key: 'review', label: 'Review & Submit' });
  return s;
}

function roleLabelFor(key) {
  if (state.applicantType !== 'couple') return 'Applicant';
  return key === 'husband' ? 'Husband' : 'Wife';
}

function render() {
  const app = document.getElementById('app');
  app.innerHTML = '';
  if (state.view === 'dashboard') {
    app.appendChild(renderDashboard());
  } else if (state.view === 'phone-gate') {
    app.appendChild(renderPhoneGate());
  } else if (state.submitted) {
    app.appendChild(renderConfirm());
  } else {
    app.appendChild(renderForm());
  }
}

function renderPhoneGate() {
  const wrap = el('div', {});
  wrap.appendChild(masthead('Enter your phone number to begin. If you’ve started before, we’ll pull up your saved details.'));
  const gate = el('div', { class: 'gate' });
  const card = el('div', { class: 'card' });
  card.appendChild(el('p', { class: 'lead' }, 'Your phone number is used to identify your application — entering it again later lets you pick up where you left off or correct earlier answers.'));
  const input = textInput(state.phone, v => (state.phone = v), { type: 'tel', numeric: true, placeholder: '5551234567' });
  card.appendChild(field('Phone number', input));
  const errBox = el('div', { class: 'gate-error' });
  card.appendChild(errBox);
  const btn = el('button', { class: 'btn btn-primary', style: 'margin-top:16px;width:100%;' }, 'Continue');
  btn.addEventListener('click', async () => {
    const key = normalizePhone(state.phone);
    if (key.length < 7) {
      errBox.textContent = 'Please enter a valid phone number.';
      return;
    }
    btn.disabled = true;
    btn.textContent = 'Checking…';
    state.phoneKey = key;
    try {
      const existing = await loadSubmission(key);
      if (existing) {
        const rec = existing;
        state.applicantType = rec.applicantType || 'couple';
        state.husband = rec.husband || blankPerson();
        state.wife = rec.wife || blankPerson();
        state.isReturning = true;
      } else {
        state.isReturning = false;
        state.husband = blankPerson();
        state.wife = blankPerson();
      }
    } catch (e) {
      state.isReturning = false;
    }
    state.step = 0;
    state.view = 'form';
    render();
  });
  card.appendChild(btn);
  card.appendChild(el('div', { class: 'gate-note' }, 'Your phone number acts as your record ID — submitting again with the same number updates your existing application instead of creating a new one.'));
  gate.appendChild(card);
  wrap.appendChild(gate);
  return wrap;
}

function renderForm() {
  const steps = stepsFor();
  const wrap = el('div', {});
  wrap.appendChild(masthead());
  if (state.isReturning) {
    wrap.appendChild(el('div', { class: 'returning-banner' }, 'Welcome back — we’ve loaded your previously submitted details for ' + state.phone + '. Update anything below and resubmit to overwrite your record.'));
  }
  const layout = el('div', { class: 'layout' });
  const rail = el('div', { class: 'rail' });
  const list = el('ul', { class: 'rail-list' });
  steps.forEach((s, i) => {
    const item = el('li', { class: 'rail-item' + (i === state.step ? ' active' : '') + (i < state.step ? ' done' : '') }, [
      el('span', { class: 'num' }, String(i + 1).padStart(2, '0')),
      el('span', {}, s.label),
    ]);
    item.addEventListener('click', () => {
      state.step = i;
      render();
    });
    list.appendChild(item);
  });
  rail.appendChild(list);
  layout.appendChild(rail);
  const card = el('div', { class: 'card' });
  const currentKey = steps[state.step].key;
  if (state.step === 0 && currentKeyIsFirst()) {
    card.appendChild(applicantTypeToggle());
  }
  if (currentKey === 'husband') card.appendChild(personForm(state.husband, roleLabelFor('husband')));
  else if (currentKey === 'wife') card.appendChild(personForm(state.wife, roleLabelFor('wife')));
  else if (currentKey === 'review') card.appendChild(reviewSection());
  const nav = el('div', { class: 'nav-row' });
  const backBtn = el('button', { class: 'btn btn-ghost' }, 'Back');
  backBtn.disabled = state.step === 0;
  backBtn.addEventListener('click', () => {
    if (state.step > 0) {
      state.step--;
      render();
      window.scrollTo(0, 0);
    }
  });
  let nextBtn;
  if (currentKey === 'review') {
    nextBtn = el('button', { class: 'btn btn-primary' }, 'Submit Application');
    nextBtn.addEventListener('click', onSubmit);
  } else {
    nextBtn = el('button', { class: 'btn btn-primary' }, 'Continue');
    nextBtn.addEventListener('click', () => {
      state.step++;
      render();
      window.scrollTo(0, 0);
    });
  }
  nav.appendChild(backBtn);
  nav.appendChild(nextBtn);
  card.appendChild(nav);
  layout.appendChild(card);
  wrap.appendChild(layout);
  wrap.appendChild(el('div', { class: 'footer-link' }, [
    document.createTextNode('Reviewing submissions? '),
    (() => {
      const a = el('a', { href: '#agent' }, 'Open agent dashboard →');
      a.addEventListener('click', () => {
        state.view = 'dashboard';
      });
      return a;
    })(),
  ]));
  return wrap;
}

function currentKeyIsFirst() {
  return true;
}

function applicantTypeToggle() {
  const row = el('div', { class: 'toggle-row' });
  const couple = el('button', { class: 'toggle-btn' + (state.applicantType === 'couple' ? ' active' : '') }, 'Married couple (joint intake)');
  const solo = el('button', { class: 'toggle-btn' + (state.applicantType === 'individual' ? ' active' : '') }, 'Individual applicant');
  couple.addEventListener('click', () => {
    state.applicantType = 'couple';
    render();
  });
  solo.addEventListener('click', () => {
    state.applicantType = 'individual';
    if (state.step >= stepsFor().length) state.step = stepsFor().length - 1;
    render();
  });
  row.appendChild(couple);
  row.appendChild(solo);
  return row;
}

function personForm(p, roleLabel) {
  const box = el('div', {});
  box.appendChild(el('h2', { class: 'section-title' }, roleLabel + '’s Details'));
  box.appendChild(el('p', { class: 'section-hint' }, 'All fields should match your government ID exactly.'));
  const personal = el('div', { class: 'group' });
  personal.appendChild(el('div', { class: 'group-label' }, 'Personal Details'));
  const g1 = el('div', { class: 'grid' });
  g1.appendChild(field('First name as per ID', textInput(p.firstName, v => (p.firstName = v))));
  g1.appendChild(field('Last name as per ID', textInput(p.lastName, v => (p.lastName = v))));
  g1.appendChild(field('Driver’s license number', textInput(p.dl, v => (p.dl = v), { mono: true })));
  g1.appendChild(field('State issuing driver’s license', selectInput(p.dlState, US_STATES, v => (p.dlState = v), 'Select state')));
  g1.appendChild(field('Immigration status', selectInput(p.immStatus, ['Citizen', 'Permanent Resident', 'Visa'], v => { p.immStatus = v; render(); }, 'Select status')));
  if (p.immStatus === 'Visa') {
    g1.appendChild(field('Visa type (F1, H1B, etc.)', textInput(p.visaType, v => (p.visaType = v))));
    g1.appendChild(field('Date of first entry to the USA', textInput(p.visaEntry, v => (p.visaEntry = v), { type: 'date' })));
  }
  g1.appendChild(field('Social Security Number', textInput(p.ssn, v => (p.ssn = v), { mono: true, format: formatSSN, placeholder: '123-45-6789' })));
  g1.appendChild(field('Phone number', textInput(p.phone, v => (p.phone = v), { type: 'tel', numeric: true, placeholder: '5551234567' })));
  g1.appendChild(field('Email address', textInput(p.email, v => (p.email = v), { type: 'email' })));
  g1.appendChild(field('Date of birth', textInput(p.dob, v => (p.dob = v), { type: 'date' })));
  g1.appendChild(field('Country of birth', selectInput(p.birthCountry, COUNTRIES, v => { p.birthCountry = v; render(); }, 'Select country')));
  if ((p.birthCountry || '').trim().toLowerCase().includes('united') || (p.birthCountry || '').trim().toLowerCase() === 'usa' || (p.birthCountry || '').trim().toLowerCase() === 'us' || (p.birthCountry || '').trim().toLowerCase() === 'united states') {
    g1.appendChild(field('State of birth', selectInput(p.birthState, US_STATES, v => (p.birthState = v), 'Select state')));
  }
  const addrField = field('Current home address', el('textarea', {}));
  addrField.querySelector('textarea').value = p.address || '';
  addrField.querySelector('textarea').addEventListener('input', e => (p.address = e.target.value));
  addrField.classList.add('span2');
  g1.appendChild(addrField);
  personal.appendChild(g1);
  box.appendChild(personal);
  const job = el('div', { class: 'group' });
  job.appendChild(el('div', { class: 'group-label' }, 'Job or Business Details'));
  const g2 = el('div', { class: 'grid' });
  g2.appendChild(field('Place of work (company name)', textInput(p.employer, v => (p.employer = v))));
  g2.appendChild(field('Working since (month/year)', textInput(p.workingSince, v => (p.workingSince = v), { placeholder: 'MM/YYYY' })));
  g2.appendChild(field('Type of business or job', textInput(p.bizType, v => (p.bizType = v))));
  g2.appendChild(field('Your position/role', textInput(p.role, v => (p.role = v))));
  job.appendChild(g2);
  box.appendChild(job);
  box.appendChild(beneficiaryGroup(p, 'primary', 'Primary Beneficiary', 'Duplicate as needed — indicate % if not equal share.'));
  box.appendChild(beneficiaryGroup(p, 'contingent', 'Contingent Beneficiary', 'Duplicate as needed — indicate % if not equal share.'));
  return box;
}

function beneficiaryGroup(p, key, title, hint) {
  const group = el('div', { class: 'group' });
  group.appendChild(el('div', { class: 'group-label' }, title));
  group.appendChild(el('p', { class: 'section-hint', style: 'margin-top:-8px;margin-bottom:16px;' }, hint));
  p[key].forEach((b, idx) => {
    const bc = el('div', { class: 'bene-card' });
    const head = el('div', { class: 'bene-head' });
    head.appendChild(el('span', { class: 'tag' }, title.toUpperCase() + ' ' + (idx + 1)));
    if (p[key].length > 1) {
      const rm = el('button', { class: 'icon-btn' }, 'Remove');
      rm.addEventListener('click', () => {
        p[key].splice(idx, 1);
        render();
      });
      head.appendChild(rm);
    }
    bc.appendChild(head);
    const bg = el('div', { class: 'grid' });
    bg.appendChild(field('Name as per ID', textInput(b.name, v => (b.name = v))));
    bg.appendChild(field('Date of birth', textInput(b.dob, v => (b.dob = v), { type: 'date' })));
    bg.appendChild(field('Social Security Number', textInput(b.ssn, v => (b.ssn = v), { mono: true, format: formatSSN, placeholder: '123-45-6789' })));
    bg.appendChild(field('Relationship with insured', textInput(b.relationship, v => (b.relationship = v))));
    bg.appendChild(field('Email', textInput(b.email, v => (b.email = v), { type: 'email' })));
    bg.appendChild(field('Phone', textInput(b.phone, v => (b.phone = v), { type: 'tel', numeric: true, placeholder: '5551234567' })));
    bg.appendChild(field('Share % (if not equal)', textInput(b.share, v => (b.share = v), { placeholder: 'e.g. 50%' })));
    const addr = field('Address (same as applicant if applicable)', textInput(b.address, v => (b.address = v)));
    addr.classList.add('span2');
    bg.appendChild(addr);
    bc.appendChild(bg);
    group.appendChild(bc);
  });
  const addBtn = el('button', { class: 'add-btn' }, '+ Add another ' + title.toLowerCase());
  addBtn.addEventListener('click', () => {
    p[key].push(blankBene());
    render();
  });
  group.appendChild(addBtn);
  return group;
}

function reviewRow(label, value) {
  return el('div', {}, [el('span', {}, label), el('b', {}, value && String(value).trim() ? value : '—')]);
}

function personReview(p, roleLabel) {
  const block = el('div', { class: 'review-block' });
  block.appendChild(el('h4', {}, roleLabel));
  const rg = el('div', { class: 'review-grid' });
  const immStatus = p.immStatus ? p.immStatus + (p.immStatus === 'Visa' ? ' — ' + p.visaType : '') : '';
  [
    ['First name', p.firstName],
    ['Last name', p.lastName],
    ['DL number', p.dl],
    ['DL state', p.dlState],
    ['Immigration status', immStatus],
    ['SSN', p.ssn],
    ['Phone', p.phone],
    ['Email', p.email],
    ['DOB', p.dob],
    ['Country of birth', p.birthCountry],
    ['State of birth', p.birthState],
    ['Address', p.address],
    ['Employer', p.employer],
    ['Working since', p.workingSince],
    ['Business type', p.bizType],
    ['Role', p.role],
  ].forEach(([l, v]) => rg.appendChild(reviewRow(l, v)));
  block.appendChild(rg);
  ['primary', 'contingent'].forEach(key => {
    const has = p[key].some(b => b.name && b.name.trim());
    block.appendChild(el('h4', { style: 'margin-top:16px;font-size:14px;' }, (key === 'primary' ? 'Primary' : 'Contingent') + ' beneficiaries'));
    if (!has) {
      block.appendChild(el('p', { class: 'empty-note' }, 'None provided.'));
      return;
    }
    p[key].forEach((b, i) => {
      if (!b.name || !b.name.trim()) return;
      const rg2 = el('div', { class: 'review-grid' });
      [
        ['Name', b.name],
        ['Relationship', b.relationship],
        ['DOB', b.dob],
        ['SSN', b.ssn],
        ['Email', b.email],
        ['Phone', b.phone],
        ['Share', b.share],
        ['Address', b.address],
      ].forEach(([l, v]) => rg2.appendChild(reviewRow(l, v)));
      block.appendChild(rg2);
      if (i < p[key].length - 1) block.appendChild(el('div', { style: 'height:10px' }));
    });
  });
  return block;
}

function reviewSection() {
  const box = el('div', {});
  box.appendChild(el('h2', { class: 'section-title' }, 'Review & Submit'));
  box.appendChild(el('p', { class: 'section-hint' }, 'Please confirm everything below is accurate before submitting.'));
  box.appendChild(personReview(state.husband, roleLabelFor('husband')));
  if (state.applicantType === 'couple') box.appendChild(personReview(state.wife, roleLabelFor('wife')));
  return box;
}

async function onSubmit() {
  const key = state.phoneKey;
  const record = {
    phone: state.phone,
    phoneKey: key,
    submittedAt: new Date().toISOString(),
    applicantType: state.applicantType,
    husband: state.husband,
    wife: state.applicantType === 'couple' ? state.wife : null,
  };
  try {
    await submitRecord(key, record);
    state.confirmCode = key;
    state.submitted = true;
    render();
    window.scrollTo(0, 0);
  } catch (err) {
    alert('Could not submit right now. Please try again in a moment.');
    console.error(err);
  }
}

function renderConfirm() {
  const wrap = el('div', {});
  wrap.appendChild(masthead(''));
  const card = el('div', { class: 'card confirm' });
  card.appendChild(el('div', { class: 'seal' }, '✓'));
  card.appendChild(el('h2', {}, 'Application received'));
  card.appendChild(el('p', {}, 'Thank you — your information has been submitted securely. Your agent will follow up shortly to review the details with you. If you need to make changes, return to this link and enter the same phone number — it will update this record instead of creating a duplicate.'));
  card.appendChild(el('div', { class: 'code-box' }, 'PHONE ON FILE: ' + state.phone));
  wrap.appendChild(card);
  return wrap;
}

function renderDashboard() {
  const wrap = el('div', {});
  wrap.appendChild(masthead('Agent dashboard — submitted trial applications (visible to anyone with this link).'));
  const top = el('div', { class: 'top-bar' });
  const search = el('input', { class: 'search', placeholder: 'Search by name or phone...' });
  const rightBtns = el('div', { style: 'display:flex;gap:14px;align-items:center;' });
  const exportBtn = el('button', { class: 'export-btn' }, '⬇ Export to Excel');
  const backLink = el('a', { href: '#', style: 'font-size:13px;color:var(--ink-soft);' }, '← Back to form');
  backLink.addEventListener('click', e => {
    e.preventDefault();
    location.hash = '';
    state.view = 'phone-gate';
    render();
  });
  rightBtns.appendChild(exportBtn);
  rightBtns.appendChild(backLink);
  top.appendChild(search);
  top.appendChild(rightBtns);
  wrap.appendChild(top);
  const listWrap = el('div', {});
  listWrap.appendChild(el('p', { class: 'section-hint' }, 'Loading submissions…'));
  wrap.appendChild(listWrap);
  loadSubmissions().then(records => {
    listWrap.innerHTML = '';
    exportBtn.addEventListener('click', () => {
      window.location.href = '/api/export';
    });
    if (records.length === 0) {
      listWrap.appendChild(el('p', { class: 'empty-note' }, 'No submissions yet. Share the form link with your clients to get started.'));
      exportBtn.disabled = true;
      return;
    }
    function draw(filtered) {
      listWrap.innerHTML = '';
      filtered.forEach(rec => {
        const item = el('div', { class: 'dash-item' });
        const name = (rec.husband.firstName || '—') + ' ' + (rec.husband.lastName || '') + (rec.wife ? ' & ' + (rec.wife.firstName || '') + ' ' + (rec.wife.lastName || '') : '');
        const row1 = el('div', { class: 'row1' }, [el('span', {}, name), el('span', {}, rec.applicantType === 'couple' ? 'Couple' : 'Individual')]);
        const row2 = el('div', { class: 'row2' }, new Date(rec.submittedAt).toLocaleString() + '  ·  PHONE ' + (rec.phone || rec.phoneKey || '—'));
        item.appendChild(row1);
        item.appendChild(row2);
        const detail = el('div', { class: 'dash-detail' });
        detail.appendChild(personReview(rec.husband, rec.applicantType === 'couple' ? 'Husband' : 'Applicant'));
        if (rec.wife) detail.appendChild(personReview(rec.wife, 'Wife'));
        item.appendChild(detail);
        item.addEventListener('click', () => item.classList.toggle('open'));
        listWrap.appendChild(item);
      });
    }
    draw(records);
    search.addEventListener('input', () => {
      const q = search.value.trim().toLowerCase();
      if (!q) { draw(records); return; }
      draw(records.filter(r => {
        const hay = [r.husband.firstName, r.husband.lastName, r.wife && r.wife.firstName, r.wife && r.wife.lastName, r.phone].filter(Boolean).join(' ').toLowerCase();
        return hay.includes(q);
      }));
    });
  });
  return wrap;
}

render();
