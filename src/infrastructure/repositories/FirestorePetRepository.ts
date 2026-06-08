import { doc, onSnapshot, setDoc } from 'firebase/firestore';
import { PetRepository } from '../../application/services/PetRepository';
import { Pet } from '../../domain/entities/Pet';

function getDb() {
  return require('../../config/firebase').db;
}

function toFirestore(pet: Pet): Record<string, unknown> {
  return {
    hunger: pet.hunger,
    happiness: pet.happiness,
    energy: pet.energy,
    lastUpdated: pet.lastUpdated,
    startedAt: pet.startedAt,
  };
}

function fromFirestore(data: Record<string, unknown>): Pet {
  return {
    hunger: (data.hunger as number) ?? 20,
    happiness: (data.happiness as number) ?? 70,
    energy: (data.energy as number) ?? 80,
    lastUpdated: (data.lastUpdated as number) ?? Date.now(),
    startedAt: (data.startedAt as number) ?? Date.now(),
  };
}

export class FirestorePetRepository implements PetRepository {
  private pet: Pet | null = null;
  private readonly coupleId: string;

  constructor(coupleId: string) {
    this.coupleId = coupleId;
  }

  private petRef() {
    return doc(getDb(), 'couples', this.coupleId, 'pet', 'state');
  }

  // null = doc no existe todavía
  subscribe(onChange: (pet: Pet | null) => void): () => void {
    return onSnapshot(this.petRef(), (snap) => {
      if (snap.exists()) {
        const pet = fromFirestore(snap.data() as Record<string, unknown>);
        this.pet = pet;
        onChange(pet);
      } else {
        onChange(null);
      }
    });
  }

  loadPet(): Pet | null {
    return this.pet;
  }

  savePet(pet: Pet): void {
    this.pet = pet;
    setDoc(this.petRef(), toFirestore(pet)).catch(() => {});
  }
}
