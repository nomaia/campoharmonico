const NOTES = ['C','C#','D','D#','E','F','F#','G','G#','A','A#','B'];

const ENHARMONICS = {
  'C#': 'Db', 'D#': 'Eb', 'F#': 'Gb', 'G#': 'Ab', 'A#': 'Bb',
  'Db': 'C#', 'Eb': 'D#', 'Gb': 'F#', 'Ab': 'G#', 'Bb': 'A#'
};

const NOTE_NAMES_PT = {
  'C':'Dó','C#':'Dó#','Db':'Réb','D':'Ré','D#':'Ré#','Eb':'Mib',
  'E':'Mi','F':'Fá','F#':'Fá#','Gb':'Solb','G':'Sol','G#':'Sol#',
  'Ab':'Láb','A':'Lá','A#':'Lá#','Bb':'Sib','B':'Si'
};

// Intervalos em semitons
const MAJOR_SCALE    = [0,2,4,5,7,9,11];
const MINOR_SCALE    = [0,2,3,5,7,8,10];

// Qualidades dos graus no campo maior: M=maior, m=menor, dim=diminuto
const MAJOR_QUALITIES = ['M','m','m','M','M','m','dim'];
const MINOR_QUALITIES = ['m','dim','M','m','m','M','M'];

const DEGREE_NAMES_MAJOR = ['I','II','III','IV','V','VI','VII'];
const DEGREE_NAMES_MINOR = ['i','ii°','III','iv','v','VI','VII'];

// Grupos de substituição por função harmônica
const SUBSTITUTE_GROUPS = {
  major: [
    [0, 2, 5],  // Tônica: I, III, VI
    [1, 3],     // Subdominante: II, IV
    [4, 6],     // Dominante: V, VII
  ],
  minor: [
    [0, 2],     // Tônica: i, III
    [1, 3, 5],  // Subdominante: ii°, iv, VI
    [4, 6],     // Dominante: v, VII
  ],
};

function getSubstituteIndices(degreeIndex, mode) {
  const groups = SUBSTITUTE_GROUPS[mode];
  const group = groups.find(g => g.includes(degreeIndex));
  return group ? group.filter(i => i !== degreeIndex) : [];
}

const DEGREE_FUNCTIONS = {
  major: [
    { name: 'Tônica', desc: 'Centro de repouso. A música "chegou em casa". Sensação de estabilidade e conclusão.' },
    { name: 'Supertônica', desc: 'Função subdominante. Cria movimento suave, muito usado antes do V.' },
    { name: 'Mediante', desc: 'Função tônica. Substitui o I com um toque mais suave, som levemente mais triste.' },
    { name: 'Subdominante', desc: 'Cria tensão leve, afasta da tônica. Começo do movimento em direção ao V.' },
    { name: 'Dominante', desc: 'Máxima tensão. Pede para resolver no I. A mais importante após a tônica.' },
    { name: 'Superdominante', desc: 'Função tônica. Substitui o I com som mais melancólico. Muito usado na MPB.' },
    { name: 'Sensível', desc: 'Acorde diminuto, instável. Raramente fica parado — resolve no I.' },
  ],
  minor: [
    { name: 'Tônica', desc: 'Centro de repouso no campo menor. Som introspectivo e melancólico.' },
    { name: 'Supertônica dim.', desc: 'Acorde instável, raramente usado sozinho. Aparece em passagens cromáticas.' },
    { name: 'Mediante', desc: 'Relativa maior — o acorde maior mais próximo. Alivia a tensão do campo menor.' },
    { name: 'Subdominante', desc: 'Função subdominante. Cria movimento no campo menor.' },
    { name: 'Dominante', desc: 'No campo menor natural é menor — muitas vezes substituído pelo V7 (dominante com sensível).' },
    { name: 'Superdominante', desc: 'Função subdominante. Som grandioso, muito usado no rock e MPB.' },
    { name: 'Subtônica', desc: 'Um tom abaixo da tônica. Muito característico do campo menor natural.' },
  ]
};

const TIPS = {
  major: [
    'Comece e termine aqui. Qualquer música em maior vai soar "em casa" no I.',
    'Tente I → II → V → I. Muito comum na bossa nova.',
    'III menor substitui o I em progressões como I → III → IV → V.',
    'IV é o acorde do "aaaah". Pense em "Let It Be" (F em Dó maior).',
    'V → I é a cadência mais forte da música ocidental. Memorize essa resolução.',
    'VI é o relativo menor — o mesmo que o i do campo menor relativo.',
    'VII diminuto aparece muito como passagem: I → VII → VI ou V → VII → I.',
  ],
  minor: [
    'Começo e fim de músicas menores. Experimente tocar arpejado.',
    'Raro sozinho. Aparece em baixaria cromática descendente.',
    'O relativo maior — mesmas notas que o campo maior correspondente.',
    'IV menor cria aquela sensação de "sufoco". Muito no blues e soul.',
    'No popular brasileiro, o V maior (dominante com sensível) é mais comum que o v menor.',
    'VI maior no campo menor tem som épico. Muito no rock progressivo.',
    'VII maior cria aquele movimento ascendente característico do rock e pop.',
  ]
};

function noteIndex(note) {
  const idx = NOTES.indexOf(note);
  if (idx !== -1) return idx;
  const enh = ENHARMONICS[note];
  return enh ? NOTES.indexOf(enh) : -1;
}

function buildScale(tonic, mode) {
  const root = noteIndex(tonic);
  const intervals = mode === 'major' ? MAJOR_SCALE : MINOR_SCALE;
  return intervals.map(i => NOTES[(root + i) % 12]);
}

function chordNotes(root, quality) {
  const r = noteIndex(root);
  if (quality === 'M')   return [NOTES[r], NOTES[(r+4)%12], NOTES[(r+7)%12]];
  if (quality === 'm')   return [NOTES[r], NOTES[(r+3)%12], NOTES[(r+7)%12]];
  if (quality === 'dim') return [NOTES[r], NOTES[(r+3)%12], NOTES[(r+6)%12]];
  return [];
}

function chordLabel(root, quality) {
  const display = NOTE_NAMES_PT[root] || root;
  if (quality === 'M')   return { symbol: root, pt: display };
  if (quality === 'm')   return { symbol: root + 'm', pt: display + 'm' };
  if (quality === 'dim') return { symbol: root + '°', pt: display + '°' };
  return { symbol: root, pt: display };
}

function buildField(tonic, mode) {
  const scale = buildScale(tonic, mode);
  const qualities = mode === 'major' ? MAJOR_QUALITIES : MINOR_QUALITIES;
  const degreeNames = mode === 'major' ? DEGREE_NAMES_MAJOR : DEGREE_NAMES_MINOR;
  const functions = DEGREE_FUNCTIONS[mode];
  const tips = TIPS[mode];

  return scale.map((note, i) => {
    const q = qualities[i];
    const label = chordLabel(note, q);
    const notes = chordNotes(note, q);
    return {
      index: i,
      degree: degreeNames[i],
      root: note,
      quality: q,
      symbol: label.symbol,
      pt: label.pt,
      notes: notes,
      notesNames: notes.map(n => NOTE_NAMES_PT[n] || n),
      function: functions[i],
      tip: tips[i],
    };
  });
}

const PROGRESSIONS = [
  {
    name: 'I – IV – V',
    degrees: [0, 3, 4],
    desc: 'A mais usada no mundo. Base do rock, samba, forró e country.',
    mode: 'both',
  },
  {
    name: 'I – V – VI – IV',
    degrees: [0, 4, 5, 3],
    desc: '"Axis of awesome" — base de centenas de hits pop.',
    mode: 'major',
  },
  {
    name: 'I – VI – II – V',
    degrees: [0, 5, 1, 4],
    desc: 'Sequência de jazz e bossa nova. Muito elegante.',
    mode: 'major',
  },
  {
    name: 'I – IV – I – V',
    degrees: [0, 3, 0, 4],
    desc: 'Clássico do blues e pagode. Simples e eficiente.',
    mode: 'both',
  },
  {
    name: 'i – VI – III – VII',
    degrees: [0, 5, 2, 6],
    desc: 'Progressão menor descendente. Som melancólico e cinemático.',
    mode: 'minor',
  },
  {
    name: 'i – iv – V – i',
    degrees: [0, 3, 4, 0],
    desc: 'Cadência menor clássica. Base de muitas músicas latinas e flamenco.',
    mode: 'minor',
  },
];

// Extensões disponíveis por grau
const EXTENSIONS = {
  major: [
    ['7M', '6', '6/9', '7M/9', '7M/#11'],   // I
    ['m7', 'm9', 'm11'],                       // II
    ['m7'],                                    // III
    ['7M', '6', '6/9', '7M/#11'],             // IV
    ['7', '9', '13', '7sus4'],                // V
    ['m7', 'm9', 'm11'],                       // VI
    ['m7(b5)'],                               // VII
  ],
  minor: [
    ['m7', 'm(7M)', 'm9', 'm11'],             // i
    ['m7(b5)'],                               // ii°
    ['7M', '6', '6/9'],                       // III
    ['m7', 'm9'],                             // iv
    ['m7', '7'],                              // v
    ['7M', '6', '6/9'],                       // VI
    ['7', '7M'],                              // VII
  ],
};

// Padrões de progressões que precedem cada grau
// type 'deg': usa o acorde do campo no degIdx
// type 'secdom': calcula o V7 do acorde no índice target
const PRECEDING_PATTERNS = {
  major: [
    [ // I
      { label: 'só V7', steps: [{ type: 'secdom', target: 0, role: 'V7 indiv.' }] },
      { label: 'II–V', steps: [{ type: 'deg', degIdx: 1, suffix: '7', role: 'IIm7' }, { type: 'secdom', target: 0, role: 'V7' }] },
      { label: 'via IIIm', steps: [{ type: 'secdom', target: 2, role: 'V7 de IIIm' }, { type: 'deg', degIdx: 2, suffix: '', role: 'IIIm' }] },
    ],
    [ // II
      { label: 'I → II', steps: [{ type: 'deg', degIdx: 0, suffix: '', role: 'I' }] },
      { label: 'VI → II', steps: [{ type: 'deg', degIdx: 5, suffix: '', role: 'VIm' }] },
      { label: 'V7/II', steps: [{ type: 'secdom', target: 1, role: 'V7 de II' }] },
    ],
    [ // III
      { label: 'I → III', steps: [{ type: 'deg', degIdx: 0, suffix: '', role: 'I' }] },
      { label: 'V7/III', steps: [{ type: 'secdom', target: 2, role: 'V7 de III' }] },
      { label: 'IV → III', steps: [{ type: 'deg', degIdx: 3, suffix: '', role: 'IV' }] },
    ],
    [ // IV
      { label: 'I → IV', steps: [{ type: 'deg', degIdx: 0, suffix: '', role: 'I' }] },
      { label: 'V7/IV', steps: [{ type: 'secdom', target: 3, role: 'V7 de IV' }] },
      { label: 'II → IV', steps: [{ type: 'deg', degIdx: 1, suffix: '', role: 'IIm' }] },
    ],
    [ // V
      { label: 'I → V', steps: [{ type: 'deg', degIdx: 0, suffix: '', role: 'I' }] },
      { label: 'II → V', steps: [{ type: 'deg', degIdx: 1, suffix: '7', role: 'IIm7' }] },
      { label: 'V7/V', steps: [{ type: 'secdom', target: 4, role: 'V7 de V' }] },
    ],
    [ // VI
      { label: 'I → VI', steps: [{ type: 'deg', degIdx: 0, suffix: '', role: 'I' }] },
      { label: 'V7/VI', steps: [{ type: 'secdom', target: 5, role: 'V7 de VI' }] },
      { label: 'IV → VI', steps: [{ type: 'deg', degIdx: 3, suffix: '', role: 'IV' }] },
    ],
    [ // VII
      { label: 'V → VII', steps: [{ type: 'deg', degIdx: 4, suffix: '', role: 'V' }] },
      { label: 'I → VII', steps: [{ type: 'deg', degIdx: 0, suffix: '', role: 'I' }] },
      { label: 'III → VII', steps: [{ type: 'deg', degIdx: 2, suffix: '', role: 'IIIm' }] },
    ],
  ],
  minor: [
    [ // i
      { label: 'só V7', steps: [{ type: 'secdom', target: 0, role: 'V7 indiv.' }] },
      { label: 'ii°–V', steps: [{ type: 'deg', degIdx: 1, suffix: '7', role: 'ii°7' }, { type: 'secdom', target: 0, role: 'V7' }] },
      { label: 'via III', steps: [{ type: 'secdom', target: 2, role: 'V7 de III' }, { type: 'deg', degIdx: 2, suffix: '', role: 'III' }] },
    ],
    [ // ii°
      { label: 'i → ii°', steps: [{ type: 'deg', degIdx: 0, suffix: '', role: 'i' }] },
      { label: 'VI → ii°', steps: [{ type: 'deg', degIdx: 5, suffix: '', role: 'VI' }] },
      { label: 'V7/ii°', steps: [{ type: 'secdom', target: 1, role: 'V7 de ii°' }] },
    ],
    [ // III
      { label: 'i → III', steps: [{ type: 'deg', degIdx: 0, suffix: '', role: 'i' }] },
      { label: 'VII → III', steps: [{ type: 'deg', degIdx: 6, suffix: '', role: 'VII' }] },
      { label: 'V7/III', steps: [{ type: 'secdom', target: 2, role: 'V7 de III' }] },
    ],
    [ // iv
      { label: 'i → iv', steps: [{ type: 'deg', degIdx: 0, suffix: '', role: 'i' }] },
      { label: 'V7/iv', steps: [{ type: 'secdom', target: 3, role: 'V7 de iv' }] },
      { label: 'ii° → iv', steps: [{ type: 'deg', degIdx: 1, suffix: '', role: 'ii°' }] },
    ],
    [ // v
      { label: 'i → v', steps: [{ type: 'deg', degIdx: 0, suffix: '', role: 'i' }] },
      { label: 'ii° → v', steps: [{ type: 'deg', degIdx: 1, suffix: '', role: 'ii°' }] },
      { label: 'V7/v', steps: [{ type: 'secdom', target: 4, role: 'V7 de v' }] },
    ],
    [ // VI
      { label: 'i → VI', steps: [{ type: 'deg', degIdx: 0, suffix: '', role: 'i' }] },
      { label: 'V7/VI', steps: [{ type: 'secdom', target: 5, role: 'V7 de VI' }] },
      { label: 'III → VI', steps: [{ type: 'deg', degIdx: 2, suffix: '', role: 'III' }] },
    ],
    [ // VII
      { label: 'III → VII', steps: [{ type: 'deg', degIdx: 2, suffix: '', role: 'III' }] },
      { label: 'i → VII', steps: [{ type: 'deg', degIdx: 0, suffix: '', role: 'i' }] },
      { label: 'V7/VII', steps: [{ type: 'secdom', target: 6, role: 'V7 de VII' }] },
    ],
  ],
};

function secondaryDominantSymbol(targetRoot) {
  const idx = noteIndex(targetRoot);
  const domIdx = (idx + 7) % 12;
  let domRoot = NOTES[domIdx];
  // prefer flat spelling when target has '#'
  if (targetRoot.includes('#') && ENHARMONICS[domRoot]) domRoot = ENHARMONICS[domRoot];
  return domRoot + '7';
}

function resolvePatterns(patterns, field) {
  return patterns.map(pattern => ({
    label: pattern.label,
    steps: pattern.steps.map(step => {
      if (step.type === 'deg') {
        const ch = field[step.degIdx];
        return { symbol: ch.symbol + (step.suffix || ''), role: step.role, quality: ch.quality };
      } else {
        const targetChord = field[step.target];
        return { symbol: secondaryDominantSymbol(targetChord.root), role: step.role, quality: 'dom' };
      }
    }),
  }));
}
