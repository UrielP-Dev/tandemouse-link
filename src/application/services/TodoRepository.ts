import { Todo } from '../../domain/entities/Todo';

export interface TodoRepository {
  subscribe(coupleId: string, cb: (todos: Todo[]) => void): () => void;
  add(coupleId: string, text: string, uid: string): Promise<void>;
  toggle(coupleId: string, id: string, done: boolean): Promise<void>;
  remove(coupleId: string, id: string): Promise<void>;
}
