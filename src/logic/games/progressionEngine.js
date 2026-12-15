/**
 * Master Facade / Re-export Barrel for Game Progression Engine
 *
 * Modularized domain modules under ./engine/:
 * - profileStorage.js: Multi-profile keys & active profile switching
 * - poolBuilder.js: Level configs, rank maps & candidate flower pool assembly
 * - leitnerEngine.js: Spaced repetition, distractors & session question generator
 * - masteryEvaluator.js: Answer evaluation, 80% mastery threshold & recommendations
 * - lessonEngine.js: Micro-batches (1–3, A & B), lesson stepper & signposts
 * - progressStorage.js: AsyncStorage persistence, session recording & resets
 * - plantTypeEngine.js: Game 5 independent tracking & morphology evaluation
 */

export * from './engine/profileStorage.js';
export * from './engine/poolBuilder.js';
export * from './engine/leitnerEngine.js';
export * from './engine/masteryEvaluator.js';
export * from './engine/lessonEngine.js';
export * from './engine/progressStorage.js';
export * from './engine/plantTypeEngine.js';
