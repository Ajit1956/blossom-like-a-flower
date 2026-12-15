import { COLOR_PRESETS } from './colorPresets';

export const RELATION_TO_THE_DIVINE_ATTRIBUTES = [
  'Adoration', 'Affection for the Divine', 'Blessings', 'Collective emotions open to the divine', 
  'Communion', 'Consciousness one with the divine consciousness', 'Devotion', 'Faith', 'Faithfulness', 
  'Friendship with the Divine', 'Humility in the love for the Divine', 'Intimacy with the Divine', 'Joy of union with the Divine', 'Love for the Divine', 'Offering', 
  'Opening', 'Prayer', 'Protection', "Radha's consciousness", 'Religious thought', 
  'Remembrance', 'Right use of the granted grace', 'Seeking for support only in the divine', 
  'Tenderness for the Divine', 'The emotions awake to the first contact with the divine', 
  'True worship', 'Trust'
];

export const RELATION_TO_DIVINE_CATEGORIES = [
  {
    title: 'RELATION TO THE DIVINE',
    subsections: [
      {
        title: 'LOVE & DEVOTION TO THE DIVINE',
        theme: { borderColor: '#F472B6' },
        attributes: [
          'Love for the Divine',
          'Affection for the Divine',
          'Tenderness for the Divine',
          'Humility in the love for the Divine',
          'Devotion'
        ]
      },
      {
        title: 'FAITH, TRUST & PROTECTION',
        theme: { borderColor: '#38BDF8' },
        attributes: [
          'Faith',
          'Faithfulness',
          'Trust',
          'Protection',
          'Seeking for support only in the divine'
        ]
      },
      {
        title: 'WORSHIP, ADORATION & OFFERING',
        theme: { borderColor: '#FDE047' },
        attributes: [
          'Adoration',
          'Offering',
          'Prayer',
          'True worship',
          'Religious thought'
        ]
      },
      {
        title: 'INTIMACY, COMMUNION & UNION',
        theme: { borderColor: '#C084FC' },
        attributes: [
          'Intimacy with the Divine',
          'Friendship with the Divine',
          'Communion',
          'Joy of union with the Divine',
          'Consciousness one with the divine consciousness'
        ]
      },
      {
        title: 'OPENING, GRACE & EMOTIONS',
        theme: { borderColor: '#4ADE80' },
        attributes: [
          'Opening',
          'Right use of the granted grace',
          'The emotions awake to the first contact with the divine',
          'Collective emotions open to the divine'
        ]
      },
      {
        title: 'REMEMBRANCE & DIVINE CONSCIOUSNESS',
        theme: { borderColor: '#FB923C' },
        attributes: [
          'Remembrance',
          'Blessings',
          "Radha's consciousness"
        ]
      }
    ]
  }
];

export const RELATION_TO_DIVINE_THEMES = {
  'Adoration': COLOR_PRESETS[1],
  'Affection for the Divine': COLOR_PRESETS[2],
  'Blessings': COLOR_PRESETS[3],
  'Collective emotions open to the divine': COLOR_PRESETS[4],
  'Communion': COLOR_PRESETS[5],
  'Consciousness one with the divine consciousness': COLOR_PRESETS[6],
  'Devotion': COLOR_PRESETS[7],
  'Faith': COLOR_PRESETS[8],
  'Faithfulness': COLOR_PRESETS[9],
  'Friendship with the Divine': COLOR_PRESETS[10],
  'Intimacy with the Divine': COLOR_PRESETS[11],
  'Joy of union with the Divine': COLOR_PRESETS[56],
  'Humility in the love for the Divine': COLOR_PRESETS[12],
  'Love for the Divine': COLOR_PRESETS[12],
  'Offering': COLOR_PRESETS[13],
  'Opening': COLOR_PRESETS[14],
  'Prayer': COLOR_PRESETS[15],
  'Protection': COLOR_PRESETS[16],
  "Radha's consciousness": COLOR_PRESETS[17],
  'Religious thought': COLOR_PRESETS[18],
  'Remembrance': COLOR_PRESETS[19],
  'Right use of the granted grace': COLOR_PRESETS[20],
  'Seeking for support only in the divine': COLOR_PRESETS[21],
  'Tenderness for the Divine': COLOR_PRESETS[22],
  'The emotions awake to the first contact with the divine': COLOR_PRESETS[23],
  'The guardian': COLOR_PRESETS[24],
  'True worship': COLOR_PRESETS[25],
  'Trust': COLOR_PRESETS[26]
};
