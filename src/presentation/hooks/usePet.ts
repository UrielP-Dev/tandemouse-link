import { useCallback, useEffect, useMemo, useRef, useState } from 'react';
import { AppState, AppStateStatus } from 'react-native';
import { petService } from '../../application/services/PetService';
import { PetRepository } from '../../application/services/PetRepository';
import { Pet } from '../../domain/entities/Pet';
import { createInitialPet } from '../../domain/useCases/createInitialPet';
import { localPetRepository } from '../../infrastructure/repositories/LocalPetRepository';

export function usePet(repository: PetRepository = localPetRepository) {
  const repositoryRef = useRef(repository);
  const appStateRef = useRef<AppStateStatus>(AppState.currentState);
  const [pet, setPet] = useState<Pet>(() => {
    const now = Date.now();
    const storedPet = repositoryRef.current.loadPet() ?? createInitialPet(now);
    const refreshedPet = petService.refreshPet(storedPet, now);

    repositoryRef.current.savePet(refreshedPet);
    return refreshedPet;
  });

  const savePet = useCallback((nextPet: Pet): Pet => {
    repositoryRef.current.savePet(nextPet);
    return nextPet;
  }, []);

  const recalculate = useCallback(() => {
    setPet((currentPet) => savePet(petService.refreshPet(currentPet, Date.now())));
  }, [savePet]);

  const feed = useCallback(() => {
    setPet((currentPet) => {
      const refreshedPet = petService.refreshPet(currentPet, Date.now());
      return savePet(petService.feedPet(refreshedPet));
    });
  }, [savePet]);

  const play = useCallback(() => {
    setPet((currentPet) => {
      const refreshedPet = petService.refreshPet(currentPet, Date.now());
      return savePet(petService.playWithPet(refreshedPet));
    });
  }, [savePet]);

  useEffect(() => {
    const subscription = AppState.addEventListener('change', (nextState) => {
      const wasInactive = appStateRef.current.match(/inactive|background/);

      if (wasInactive && nextState === 'active') {
        recalculate();
      }

      appStateRef.current = nextState;
    });

    return () => subscription.remove();
  }, [recalculate]);

  const presentation = useMemo(
    () => ({
      evolutionStage: petService.getPetEvolutionStage(pet),
      mood: petService.getPetMood(pet),
    }),
    [pet],
  );

  return {
    pet,
    ...presentation,
    actions: {
      feed,
      play,
      recalculate,
    },
  };
}
