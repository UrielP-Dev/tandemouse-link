import { Pet } from '../../domain/entities/Pet';

// The hook uses this port instead of depending on storage details.
// A Firebase repository can later implement the same contract without changing UI code.
export interface PetRepository {
  loadPet(): Pet | null;
  savePet(pet: Pet): void;
}
