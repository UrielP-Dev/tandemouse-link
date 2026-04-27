import { Pet } from '../../domain/entities/Pet';
import { feedPet } from '../../domain/useCases/feedPet';
import { getPetEvolutionStage, getPetMood } from '../../domain/useCases/getPetPresentationState';
import { playWithPet } from '../../domain/useCases/playWithPet';
import { updatePetState } from '../../domain/useCases/updatePetState';

export const petService = {
  refreshPet(pet: Pet, now: number): Pet {
    return updatePetState(pet, now - pet.lastUpdated);
  },
  feedPet,
  playWithPet,
  getPetEvolutionStage,
  getPetMood,
};
