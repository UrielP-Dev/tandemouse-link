import { Pet } from '../entities/Pet';
import { PET_ACTION_RULES, PET_STAT_LIMITS } from '../../shared/constants/petRules';
import { clamp } from '../../shared/utils/clamp';

export function feedPet(pet: Pet): Pet {
  return {
    ...pet,
    hunger: clamp(
      pet.hunger - PET_ACTION_RULES.feedHungerReduction,
      PET_STAT_LIMITS.min,
      PET_STAT_LIMITS.max,
    ),
    happiness: clamp(
      pet.happiness + PET_ACTION_RULES.feedHappinessBoost,
      PET_STAT_LIMITS.min,
      PET_STAT_LIMITS.max,
    ),
  };
}
