import { useCallback, useEffect, useMemo, useRef, useState } from 'react';
import { AppState, AppStateStatus } from 'react-native';
import { petService } from '../../application/services/PetService';
import { PetRepository } from '../../application/services/PetRepository';
import { Pet } from '../../domain/entities/Pet';
import { createInitialPet } from '../../domain/useCases/createInitialPet';
import { FirestorePetRepository } from '../../infrastructure/repositories/FirestorePetRepository';
import { localPetRepository } from '../../infrastructure/repositories/LocalPetRepository';

export function usePet(coupleId?: string | null) {
  const appStateRef = useRef<AppStateStatus>(AppState.currentState);
  const repoRef = useRef<PetRepository>(localPetRepository);
  const initializedRef = useRef(false);
  const [pet, setPet] = useState<Pet>(() => createInitialPet(Date.now()));
  const [ready, setReady] = useState(false);

  useEffect(() => {
    initializedRef.current = false;
    setReady(false);

    if (coupleId) {
      const firestoreRepo = new FirestorePetRepository(coupleId);
      repoRef.current = firestoreRepo;

      const unsub = firestoreRepo.subscribe((remotePet) => {
        if (!initializedRef.current) {
          // Primera carga: aplicar decaimiento acumulado y guardar
          initializedRef.current = true;
          const now = Date.now();
          const base = remotePet ?? createInitialPet(now);
          const refreshed = petService.refreshPet(base, now);
          firestoreRepo.savePet(refreshed);
          setPet(refreshed);
          setReady(true);
        } else if (remotePet) {
          // Actualización en vivo desde la pareja — solo mostrar, no re-guardar
          setPet(remotePet);
        }
      });

      return unsub;
    } else {
      // Sin pareja: usar almacenamiento local
      const repo = localPetRepository;
      repoRef.current = repo;
      repo.restore().then(() => {
        const now = Date.now();
        const stored = repo.loadPet() ?? createInitialPet(now);
        const refreshed = petService.refreshPet(stored, now);
        repo.savePet(refreshed);
        setPet(refreshed);
        initializedRef.current = true;
        setReady(true);
      });
    }
  }, [coupleId]);

  const savePet = useCallback((nextPet: Pet): Pet => {
    repoRef.current.savePet(nextPet);
    return nextPet;
  }, []);

  const recalculate = useCallback(() => {
    setPet((current) => savePet(petService.refreshPet(current, Date.now())));
  }, [savePet]);

  const feed = useCallback(() => {
    setPet((current) => {
      const refreshed = petService.refreshPet(current, Date.now());
      return savePet(petService.feedPet(refreshed));
    });
  }, [savePet]);

  const play = useCallback(() => {
    setPet((current) => {
      const refreshed = petService.refreshPet(current, Date.now());
      return savePet(petService.playWithPet(refreshed));
    });
  }, [savePet]);

  useEffect(() => {
    const subscription = AppState.addEventListener('change', (nextState) => {
      const wasInactive = appStateRef.current.match(/inactive|background/);
      if (wasInactive && nextState === 'active') recalculate();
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
    ready,
    ...presentation,
    actions: { feed, play, recalculate },
  };
}
