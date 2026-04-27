import { Pet, PetEvolutionStage, PetMood } from '../entities/Pet';

export function getPetEvolutionStage(pet: Pet): PetEvolutionStage {
  const careScore = (100 - pet.hunger + pet.happiness + pet.energy) / 3;

  if (careScore >= 78) {
    return 'bonded';
  }

  if (careScore >= 52) {
    return 'growing';
  }

  return 'baby';
}

export function getPetMood(pet: Pet): PetMood {
  if (pet.hunger >= 72) {
    return 'hungry';
  }

  if (pet.energy <= 25) {
    return 'tired';
  }

  if (pet.happiness >= 72) {
    return 'happy';
  }

  return 'calm';
}
