import {
  addDoc,
  collection,
  deleteDoc,
  doc,
  onSnapshot,
  orderBy,
  query,
  updateDoc,
} from 'firebase/firestore';
import { TodoRepository } from '../../application/services/TodoRepository';
import { Todo } from '../../domain/entities/Todo';

function getDb() {
  return require('../../config/firebase').db;
}

function todosCol(coupleId: string) {
  return collection(getDb(), 'couples', coupleId, 'todos');
}

function fromDoc(id: string, data: Record<string, unknown>): Todo {
  return {
    id,
    text: (data.text as string) ?? '',
    done: (data.done as boolean) ?? false,
    createdAt: (data.createdAt as number) ?? Date.now(),
    createdBy: (data.createdBy as string) ?? '',
  };
}

class FirestoreTodoRepository implements TodoRepository {
  subscribe(coupleId: string, cb: (todos: Todo[]) => void): () => void {
    const q = query(todosCol(coupleId), orderBy('createdAt', 'asc'));
    return onSnapshot(q, (snap) => {
      cb(snap.docs.map((d) => fromDoc(d.id, d.data() as Record<string, unknown>)));
    });
  }

  async add(coupleId: string, text: string, uid: string): Promise<void> {
    await addDoc(todosCol(coupleId), {
      text,
      done: false,
      createdAt: Date.now(),
      createdBy: uid,
    });
  }

  async toggle(coupleId: string, id: string, done: boolean): Promise<void> {
    await updateDoc(doc(getDb(), 'couples', coupleId, 'todos', id), { done });
  }

  async remove(coupleId: string, id: string): Promise<void> {
    await deleteDoc(doc(getDb(), 'couples', coupleId, 'todos', id));
  }
}

export const firestoreTodoRepository = new FirestoreTodoRepository();
