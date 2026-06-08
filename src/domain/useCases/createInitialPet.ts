import { Pet } from '../entities/Pet';

export function createInitialPet(now: number): Pet {
  return {
    hunger: 20,
    happiness: 70,
    energy: 80,
    lastUpdated: now,
    startedAt: now,
  };
}
