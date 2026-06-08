import AsyncStorage from '@react-native-async-storage/async-storage';
import { Pet } from '../../domain/entities/Pet';
import { PetRepository } from '../../application/services/PetRepository';

const STORAGE_KEY = '@tandemouse:pet';

class LocalPetRepository implements PetRepository {
  private pet: Pet | null = null;

  async restore(): Promise<Pet | null> {
    try {
      const raw = await AsyncStorage.getItem(STORAGE_KEY);
      if (raw) {
        this.pet = JSON.parse(raw);
      }
    } catch {}
    return this.pet;
  }

  loadPet(): Pet | null {
    return this.pet;
  }

  savePet(pet: Pet): void {
    this.pet = pet;
    AsyncStorage.setItem(STORAGE_KEY, JSON.stringify(pet)).catch(() => {});
  }
}

export const localPetRepository = new LocalPetRepository();
