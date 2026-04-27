import { Pet } from '../entities/Pet';
import { PET_STAT_LIMITS, PET_TIME_RULES } from '../../shared/constants/petRules';
import { clamp } from '../../shared/utils/clamp';

export function updatePetState(pet: Pet, elapsedTime: number): Pet {
  const elapsedHours = Math.max(elapsedTime, 0) / PET_TIME_RULES.millisecondsPerHour;
  const hunger = clamp(
    pet.hunger + elapsedHours * PET_TIME_RULES.hungerIncreasePerHour,
    PET_STAT_LIMITS.min,
    PET_STAT_LIMITS.max,
  );

  const hungerPressure = hunger > 70 ? 1.5 : 1;
  const happiness = clamp(
    pet.happiness - elapsedHours * PET_TIME_RULES.happinessDecreasePerHour * hungerPressure,
    PET_STAT_LIMITS.min,
    PET_STAT_LIMITS.max,
  );

  const energy = clamp(
    pet.energy + elapsedHours * PET_TIME_RULES.energyRecoveryPerHour,
    PET_STAT_LIMITS.min,
    PET_STAT_LIMITS.max,
  );

  return {
    ...pet,
    hunger,
    happiness,
    energy,
    lastUpdated: pet.lastUpdated + Math.max(elapsedTime, 0),
  };
}
