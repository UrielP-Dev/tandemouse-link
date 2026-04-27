export const PET_STAT_LIMITS = {
  min: 0,
  max: 100,
} as const;

export const PET_TIME_RULES = {
  millisecondsPerHour: 60 * 60 * 1000,
  hungerIncreasePerHour: 8,
  happinessDecreasePerHour: 5,
  energyRecoveryPerHour: 7,
} as const;

export const PET_ACTION_RULES = {
  feedHungerReduction: 24,
  feedHappinessBoost: 4,
  playHappinessBoost: 18,
  playEnergyCost: 16,
  playHungerCost: 6,
  tiredPlayHappinessBoost: 6,
} as const;
