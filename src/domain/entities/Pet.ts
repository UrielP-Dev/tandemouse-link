export type PetEvolutionStage = 'baby' | 'growing' | 'bonded';

export type PetMood = 'happy' | 'calm' | 'tired' | 'hungry';

export interface Pet {
  hunger: number;
  happiness: number;
  energy: number;
  lastUpdated: number;
  startedAt: number;
}

export interface PetStats {
  hunger: number;
  happiness: number;
  energy: number;
}
