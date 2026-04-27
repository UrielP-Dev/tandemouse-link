import { Pet } from '../entities/Pet';
import { PET_ACTION_RULES, PET_STAT_LIMITS } from '../../shared/constants/petRules';
import { clamp } from '../../shared/utils/clamp';

export function playWithPet(pet: Pet): Pet {
  const isTired = pet.energy < PET_ACTION_RULES.playEnergyCost;
  const happinessBoost = isTired
    ? PET_ACTION_RULES.tiredPlayHappinessBoost
    : PET_ACTION_RULES.playHappinessBoost;

  return {
    ...pet,
    hunger: clamp(
      pet.hunger + PET_ACTION_RULES.playHungerCost,
      PET_STAT_LIMITS.min,
      PET_STAT_LIMITS.max,
    ),
    happiness: clamp(pet.happiness + happinessBoost, PET_STAT_LIMITS.min, PET_STAT_LIMITS.max),
    energy: clamp(
      pet.energy - PET_ACTION_RULES.playEnergyCost,
      PET_STAT_LIMITS.min,
      PET_STAT_LIMITS.max,
    ),
  };
}
