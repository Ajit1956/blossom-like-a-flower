import { COLOR_PRESETS } from './colorPresets';

export const YOGA_CATEGORIES = [
  {
    title: 'EFFORT TO UNITE WITH THE DIVINE',
    subsections: [
      {
        title: 'ASPIRATION & DEVOTION TO THE TRUTH',
        theme: { headerColor: '#FB7185', textColor: '#FB7185', borderColor: '#FB7185' },
        attributes: [
          'Aspiration',
          'Effort towards the Truth',
          'Energy turned towards the Divine',
          'Exclusive turning of all movements towards the divine'
        ]
      },
      {
        title: 'REJECTION & DETACHMENT',
        theme: { headerColor: '#F87171', textColor: '#F87171', borderColor: '#F87171' },
        attributes: [
          'Rejection',
          'Absence of desire',
          'Renunciation of desire',
          'Detachment from all that is not the Divine',
          'Turning of wrong movements into right movements'
        ]
      },
      {
        title: 'SURRENDER & SELF-GIVING',
        theme: { headerColor: '#5EEAD4', textColor: '#5EEAD4', borderColor: '#5EEAD4' },
        attributes: [
          'Surrender',
          'Entire self-giving',
          'Obscurity offers itself to be transformed',
          'Remembrance of Sri Aurobindo',
          "Opening to Sri Aurobindo's force"
        ]
      },
      {
        title: 'CONSECRATION',
        theme: { headerColor: '#A78BFA', textColor: '#A78BFA', borderColor: '#A78BFA' },
        attributes: [
          'Consecration',
          'Beauty arising from consecration',
          'Purity arising from perfect consecration',
          'Vital consecration'
        ]
      },
      {
        title: 'THE PERFECT PATH & DISCIPLINE',
        theme: { headerColor: '#34D399', textColor: '#34D399', borderColor: '#34D399' },
        attributes: [
          'Perfect path',
          'Road to the divine',
          'Stages to the supreme',
          'Tapasya'
        ]
      },
      {
        title: 'WILL, VIGILANCE & DEDICATION',
        theme: { headerColor: '#FBBF24', textColor: '#FBBF24', borderColor: '#FBBF24' },
        attributes: [
          'Power aspiring to become an instrument',
          'Sentry',
          'To live only for the Divine',
          'Vigilance',
          'Will in course of uniting itself with the divine will'
        ]
      }
    ]
  },
  {
    title: 'ACHIEVEMENT & REALISATION',
    subsections: [
      {
        title: 'TRANSFORMATION, OCCULTISM & NEW BIRTH',
        theme: { headerColor: '#FDE047', textColor: '#FDE047', borderColor: '#FDE047' },
        attributes: [
          'Alchemy',
          'Conversion',
          'Initiation',
          'New birth',
          'Occultism'
        ]
      },
      {
        title: 'REALISATION, LIBERATION & DIVINE WILL',
        theme: { headerColor: '#C084FC', textColor: '#C084FC', borderColor: '#C084FC' },
        attributes: [
          'Abolition of the ego',
          'Liberation',
          'Realisation',
          'Transformation',
          'Will one with the divine will'
        ]
      }
    ]
  }
];

// Attach .attributes for backwards compatibility
YOGA_CATEGORIES.forEach(cat => {
  if (cat.subsections && !cat.attributes) {
    cat.attributes = cat.subsections.flatMap(sub => sub.attributes);
  }
});

export const YOGA_THEMES = {
  'Aspiration': COLOR_PRESETS[27],
  'Rejection': COLOR_PRESETS[28],
  'Absence of desire': COLOR_PRESETS[28],
  'Renunciation of desire': COLOR_PRESETS[28],
  'Surrender': COLOR_PRESETS[29],
  'Remembrance of Sri Aurobindo': COLOR_PRESETS[57],
  "Opening to Sri Aurobindo's force": COLOR_PRESETS[58],
  'Detachment from all that is not the Divine': COLOR_PRESETS[30],
  'Effort towards the Truth': COLOR_PRESETS[31],
  'Energy turned towards the Divine': COLOR_PRESETS[32],
  'Entire self-giving': COLOR_PRESETS[33],
  'Exclusive turning of all movements towards the divine': COLOR_PRESETS[34],
  'Obscurity offers itself to be transformed': COLOR_PRESETS[35],
  'Occultism': COLOR_PRESETS[36],
  'Perfect path': COLOR_PRESETS[37],
  'Power aspiring to become an instrument': COLOR_PRESETS[38],
  'Road to the divine': COLOR_PRESETS[39],
  'Sentry': COLOR_PRESETS[40],
  'Stages to the supreme': COLOR_PRESETS[41],
  'Tapasya': COLOR_PRESETS[42],
  'To live only for the Divine': COLOR_PRESETS[43],
  'Turning of wrong movements into right movements': COLOR_PRESETS[44],
  'Vigilance': COLOR_PRESETS[45],
  'Will in course of uniting itself with the divine will': COLOR_PRESETS[46],
  'Abolition of the ego': COLOR_PRESETS[47],
  'Alchemy': COLOR_PRESETS[48],
  'Conversion': COLOR_PRESETS[49],
  'Initiation': COLOR_PRESETS[50],
  'Liberation': COLOR_PRESETS[51],
  'New birth': COLOR_PRESETS[52],
  'Realisation': COLOR_PRESETS[53],
  'Transformation': COLOR_PRESETS[54],
  'Will one with the divine will': COLOR_PRESETS[55],
  'Consecration': { bgColor: '#1E1022', borderColor: '#A78BFA', textColor: '#F3E8FF', borderWidth: 2.0 },
  'Beauty arising from consecration': { bgColor: '#1E1022', borderColor: '#A78BFA', textColor: '#F3E8FF', borderWidth: 2.0 },
  'Purity arising from perfect consecration': { bgColor: '#1E1022', borderColor: '#A78BFA', textColor: '#F3E8FF', borderWidth: 2.0 },
  'Vital consecration': { bgColor: '#1E1022', borderColor: '#A78BFA', textColor: '#F3E8FF', borderWidth: 2.0 }
};
