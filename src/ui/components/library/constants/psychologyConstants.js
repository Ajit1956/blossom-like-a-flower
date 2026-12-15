import { INNER_STATE_AND_MIND_CATEGORIES } from './innerStateAndMindCategories';
import { VIRTUES_AND_WILL_CATEGORIES } from './virtuesAndWillCategories';

export * from './planesAndPartsConstants';

export const HUMAN_PSYCHOLOGY_MAIN_GROUPS = [
  {
    title: 'INNER STATE & BEING',
    items: [
      { label: 'Inner State & Being', categoryKey: 'Inner State & Being' },
      { label: 'Empathy & Grace', categoryKey: 'Empathy & Grace' }
    ]
  },
  {
    title: 'MIND, EMOTIONS, VIRTUES & QUALITIES',
    items: [
      { label: 'Mind', categoryKey: 'Mind' },
      { label: 'Emotions', categoryKey: 'Emotions' },
      { label: 'Virtues & Qualities', categoryKey: 'Virtues & Qualities' }
    ]
  },
  {
    title: 'WILL, GROWTH, RELATIONSHIPS & DIFFICULTIES',
    items: [
      { label: 'Will', categoryKey: 'Will' },
      { label: 'Movements of growth', categoryKey: 'Movements of growth' },
      { label: 'Relation with others', categoryKey: 'Relation with others' },
      { label: 'Difficulties', categoryKey: 'Difficulties' }
    ]
  }
];

export const HUMAN_PSYCHOLOGY_CATEGORIES = [
  ...INNER_STATE_AND_MIND_CATEGORIES,
  ...VIRTUES_AND_WILL_CATEGORIES
];

HUMAN_PSYCHOLOGY_CATEGORIES.forEach(cat => {
  if (cat.subsections && !cat.attributes) {
    cat.attributes = cat.subsections.flatMap(sub => sub.attributes);
  }
});
