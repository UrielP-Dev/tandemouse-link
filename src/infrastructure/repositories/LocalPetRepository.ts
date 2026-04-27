import { Pet } from '../../domain/entities/Pet';
import { PetRepository } from '../../application/services/PetRepository';

class LocalPetRepository implements PetRepository {
  private pet: Pet | null = null;

  loadPet(): Pet | null {
    return this.pet;
  }

  savePet(pet: Pet): void {
    this.pet = pet;
  }
}

export const localPetRepository = new LocalPetRepository();
