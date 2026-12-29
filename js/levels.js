/**
 * Reusable level definitions for the two playable levels.
 * Extend each config with entities, thermal signatures, hazards, and wave data
 * when building out full gameplay mechanics.
 */
export const LEVELS = {
  level1: {
    id: 'level1',
    number: 1,
    name: 'Canopy Threshold',
    theme: {
      topColor: '#071b16',
      bottomColor: '#030807',
      primaryAccent: '#2dffc4',
      secondaryAccent: '#22d3ee',
      sporeColor: 'rgba(45, 255, 196, 0.72)',
      gridColor: 'rgba(45, 255, 196, 0.08)',
    },
    meta: {
      spectrumTarget: 'Emerald / Cyan',
      description: 'Foundation slot ready for Level 1 entities and bolometer mechanics.',
    },
  },
  level2: {
    id: 'level2',
    number: 2,
    name: 'Prism Abyss',
    theme: {
      topColor: '#190b1d',
      bottomColor: '#05040a',
      primaryAccent: '#f43f8e',
      secondaryAccent: '#fbbf24',
      sporeColor: 'rgba(244, 63, 142, 0.72)',
      gridColor: 'rgba(244, 63, 142, 0.08)',
    },
    meta: {
      spectrumTarget: 'Magenta / Amber',
      description: 'Foundation slot ready for Level 2 entities and escalated hazards.',
    },
  },
};
