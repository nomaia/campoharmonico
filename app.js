let currentTonic = 'A';
let currentMode = 'major';
let selectedDegree = null;

const tonicSelect = document.getElementById('tonic');
const btnMajor = document.getElementById('btn-major');
const btnMinor = document.getElementById('btn-minor');
const degreesGrid = document.getElementById('degrees-grid');
const degreeInfo = document.getElementById('degree-info');
const fieldTitle = document.getElementById('field-title');
const progressionsGrid = document.getElementById('progressions-grid');

const TONIC_NAMES = {
  C:'Dó', G:'Sol', D:'Ré', A:'Lá', E:'Mi', B:'Si',
  F:'Fá', Bb:'Sib', Eb:'Mib', Ab:'Láb', Db:'Réb', 'F#':'Fá#'
};

function render() {
  const field = buildField(currentTonic, currentMode);
  const modeName = currentMode === 'major' ? 'Maior' : 'Menor';
  const tonicPt = TONIC_NAMES[currentTonic] || currentTonic;

  fieldTitle.textContent = `Campo Harmônico de ${tonicPt} ${modeName}`;

  degreesGrid.innerHTML = '';
  field.forEach(chord => {
    const card = document.createElement('div');
    card.className = `degree-card quality-${chord.quality}`;
    if (selectedDegree === chord.index) card.classList.add('selected');

    card.innerHTML = `
      <span class="degree-label">${chord.degree}</span>
      <span class="chord-symbol">${chord.symbol}</span>
      <span class="chord-function">${chord.function.name}</span>
    `;
    card.addEventListener('click', () => selectDegree(chord, card));
    degreesGrid.appendChild(card);
  });

  renderProgressions(field);

  if (selectedDegree !== null) {
    const chord = field[selectedDegree];
    showDegreeInfo(chord);
  }
}

function selectDegree(chord, cardEl) {
  document.querySelectorAll('.degree-card').forEach(c => c.classList.remove('selected'));
  if (selectedDegree === chord.index) {
    selectedDegree = null;
    degreeInfo.hidden = true;
    return;
  }
  selectedDegree = chord.index;
  cardEl.classList.add('selected');
  showDegreeInfo(chord);
}

function showDegreeInfo(chord) {
  document.getElementById('info-degree').textContent = chord.degree;
  document.getElementById('info-chord').textContent = chord.symbol;
  document.getElementById('info-function').textContent = chord.function.desc;
  document.getElementById('info-tip').textContent = '💡 ' + chord.tip;

  const field = buildField(currentTonic, currentMode);

  // Substitutos
  const subIndices = getSubstituteIndices(chord.index, currentMode);
  const subsEl = document.getElementById('info-substitutes');
  const subChipsEl = document.getElementById('info-sub-chips');
  subChipsEl.innerHTML = '';
  if (subIndices.length > 0) {
    subIndices.forEach(i => {
      const sub = field[i];
      const chip = document.createElement('button');
      chip.className = `sub-chip quality-${sub.quality}`;
      chip.innerHTML = `<span class="sub-symbol">${sub.symbol}</span><span class="sub-degree">${sub.degree}</span>`;
      chip.addEventListener('click', () => selectDegree(sub, degreesGrid.children[i]));
      subChipsEl.appendChild(chip);
    });
    subsEl.hidden = false;
  } else {
    subsEl.hidden = true;
  }

  // Extensões
  const extEl = document.getElementById('info-extensions');
  const extChipsEl = document.getElementById('info-ext-chips');
  extChipsEl.innerHTML = '';
  const exts = EXTENSIONS[currentMode][chord.index] || [];
  if (exts.length > 0) {
    exts.forEach(ext => {
      const chip = document.createElement('span');
      chip.className = 'ext-chip';
      chip.textContent = chord.root + ext;
      extChipsEl.appendChild(chip);
    });
    extEl.hidden = false;
  } else {
    extEl.hidden = true;
  }

  // Progressões que precedem
  const precListEl = document.getElementById('info-prec-list');
  precListEl.innerHTML = '';
  const patterns = PRECEDING_PATTERNS[currentMode][chord.index] || [];
  const resolved = resolvePatterns(patterns, field);
  resolved.forEach(prog => {
    const row = document.createElement('div');
    row.className = 'prec-row';

    const label = document.createElement('span');
    label.className = 'prec-label';
    label.textContent = prog.label + ' →';
    row.appendChild(label);

    const flow = document.createElement('div');
    flow.className = 'prec-flow';
    prog.steps.forEach((step, i) => {
      if (i > 0) {
        const dot = document.createElement('span');
        dot.className = 'prec-dot';
        dot.textContent = '·';
        flow.appendChild(dot);
      }
      const chip = document.createElement('div');
      chip.className = `prec-chip quality-${step.quality}`;
      chip.innerHTML = `<span class="prec-symbol">${step.symbol}</span><span class="prec-role">${step.role}</span>`;
      flow.appendChild(chip);
    });

    const arrow = document.createElement('span');
    arrow.className = 'prec-arrow';
    arrow.textContent = '→';
    flow.appendChild(arrow);

    const target = document.createElement('div');
    target.className = `prec-chip quality-${chord.quality} prec-target`;
    target.innerHTML = `<span class="prec-symbol">${chord.symbol}</span>`;
    flow.appendChild(target);

    row.appendChild(flow);
    precListEl.appendChild(row);
  });

  // Notas
  const notesEl = document.getElementById('info-notes');
  notesEl.innerHTML = '';
  chord.notesNames.forEach(n => {
    const span = document.createElement('span');
    span.className = 'note-pill';
    span.textContent = n;
    notesEl.appendChild(span);
  });

  degreeInfo.hidden = false;
  degreeInfo.scrollIntoView({ behavior: 'smooth', block: 'nearest' });
}

function renderProgressions(field) {
  progressionsGrid.innerHTML = '';

  const relevant = PROGRESSIONS.filter(p =>
    p.mode === 'both' ||
    p.mode === currentMode
  );

  relevant.forEach(prog => {
    const chords = prog.degrees.map(i => field[i]?.symbol || '?');
    const card = document.createElement('div');
    card.className = 'progression-card';
    card.innerHTML = `
      <div class="prog-name">${prog.name}</div>
      <div class="prog-chords">${chords.join(' → ')}</div>
      <div class="prog-desc">${prog.desc}</div>
    `;
    card.addEventListener('click', () => {
      document.querySelectorAll('.progression-card').forEach(c => c.classList.remove('active'));
      card.classList.add('active');
      highlightDegrees(prog.degrees);
    });
    progressionsGrid.appendChild(card);
  });
}

function highlightDegrees(indices) {
  const cards = document.querySelectorAll('.degree-card');
  cards.forEach((c, i) => {
    c.classList.toggle('highlighted', indices.includes(i));
  });
}

btnMajor.addEventListener('click', () => {
  currentMode = 'major';
  btnMajor.classList.add('active');
  btnMinor.classList.remove('active');
  selectedDegree = null;
  degreeInfo.hidden = true;
  render();
});

btnMinor.addEventListener('click', () => {
  currentMode = 'minor';
  btnMinor.classList.add('active');
  btnMajor.classList.remove('active');
  selectedDegree = null;
  degreeInfo.hidden = true;
  render();
});

tonicSelect.addEventListener('change', () => {
  currentTonic = tonicSelect.value;
  selectedDegree = null;
  degreeInfo.hidden = true;
  document.querySelectorAll('.degree-card').forEach(c => c.classList.remove('highlighted'));
  render();
});

render();
