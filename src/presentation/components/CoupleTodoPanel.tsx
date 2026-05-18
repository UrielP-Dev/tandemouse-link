import DateTimePicker, {
  type DateTimePickerEvent,
} from '@react-native-community/datetimepicker';
import { useCallback, useEffect, useMemo, useState } from 'react';
import {
  KeyboardAvoidingView,
  Modal,
  Platform,
  Pressable,
  ScrollView,
  Switch,
  Text,
  TextInput,
  View,
} from 'react-native';
import type { CoupleTodo } from '../../domain/entities/coupleContent';
import { REMINDER_OPTIONS } from '../../domain/entities/coupleContent';
import { useCoupleSpace } from '../context/CoupleSpaceContext';
import { useCoupleTodos } from '../context/CoupleTodosContext';

const WEEKDAYS = ['dom', 'lun', 'mar', 'mié', 'jue', 'vie', 'sáb'];
const MONTHS = [
  'ene',
  'feb',
  'mar',
  'abr',
  'may',
  'jun',
  'jul',
  'ago',
  'sep',
  'oct',
  'nov',
  'dic',
];

function pad2(n: number): string {
  return String(n).padStart(2, '0');
}

function defaultDueDate(): Date {
  const d = new Date();
  d.setSeconds(0, 0);
  d.setHours(9, 0, 0, 0);
  return d;
}

function formatDateHuman(d: Date): string {
  return `${WEEKDAYS[d.getDay()]!}, ${d.getDate()} ${MONTHS[d.getMonth()]!} ${d.getFullYear()}`;
}

function formatTimeHuman(d: Date): string {
  return `${pad2(d.getHours())}:${pad2(d.getMinutes())}`;
}

function mergeDatePart(base: Date, picked: Date): Date {
  const n = new Date(base);
  n.setFullYear(picked.getFullYear(), picked.getMonth(), picked.getDate());
  return n;
}

function mergeTimePart(base: Date, picked: Date): Date {
  const n = new Date(base);
  n.setHours(picked.getHours(), picked.getMinutes(), 0, 0);
  return n;
}

type PickerStep = 'date' | 'time' | null;

export function CoupleTodoPanel() {
  const { ready } = useCoupleSpace();
  const { todos, loading, error, addTodo, updateTodo, toggleTodo, deleteTodo } = useCoupleTodos();

  const [createOpen, setCreateOpen] = useState(false);
  const [createTitle, setCreateTitle] = useState('');

  const [editing, setEditing] = useState<CoupleTodo | null>(null);
  const [editTitle, setEditTitle] = useState('');
  const [editPlace, setEditPlace] = useState('');
  const [editScheduleEnabled, setEditScheduleEnabled] = useState(false);
  const [editDueAt, setEditDueAt] = useState<Date>(() => defaultDueDate());
  const [pickerStep, setPickerStep] = useState<PickerStep>(null);
  const [editReminder, setEditReminder] = useState(false);
  const [editReminderMin, setEditReminderMin] = useState<number>(REMINDER_OPTIONS[0]!.minutes);

  useEffect(() => {
    if (!editing) {
      return;
    }
    setEditTitle(editing.title);
    setEditPlace(editing.place ?? '');
    setEditReminder(editing.reminderEnabled);
    setEditReminderMin(editing.reminderOffsetMinutes ?? REMINDER_OPTIONS[0]!.minutes);
    setPickerStep(null);
    if (editing.dueAt) {
      setEditScheduleEnabled(true);
      setEditDueAt(editing.dueAt.toDate());
    } else {
      setEditScheduleEnabled(false);
      setEditDueAt(defaultDueDate());
    }
  }, [editing]);

  const closeCreate = useCallback(() => {
    setCreateOpen(false);
    setCreateTitle('');
  }, []);

  const closeEdit = useCallback(() => {
    setEditing(null);
    setPickerStep(null);
  }, []);

  const handleCreate = useCallback(async () => {
    const trimmed = createTitle.trim();
    if (!trimmed) {
      return;
    }
    await addTodo({
      title: trimmed,
      dueAt: null,
      place: null,
      reminderEnabled: false,
      reminderOffsetMinutes: null,
    });
    closeCreate();
  }, [addTodo, closeCreate, createTitle]);

  const handleSaveEdit = useCallback(async () => {
    if (!editing) {
      return;
    }
    const trimmed = editTitle.trim();
    if (!trimmed) {
      return;
    }
    const dueAt = editScheduleEnabled ? editDueAt : null;
    await updateTodo(editing.id, {
      title: trimmed,
      dueAt,
      place: editPlace.trim() || null,
      reminderEnabled: editReminder && dueAt != null,
      reminderOffsetMinutes:
        editReminder && dueAt != null ? editReminderMin : null,
    });
    closeEdit();
  }, [
    closeEdit,
    editDueAt,
    editPlace,
    editReminder,
    editReminderMin,
    editScheduleEnabled,
    editTitle,
    editing,
    updateTodo,
  ]);

  const onScheduleToggle = useCallback((value: boolean) => {
    setEditScheduleEnabled(value);
    if (value) {
      setEditDueAt((d) => d ?? defaultDueDate());
    } else {
      setPickerStep(null);
      setEditReminder(false);
    }
  }, []);

  const onDatePicked = useCallback((event: DateTimePickerEvent, selected?: Date) => {
    if (Platform.OS === 'android') {
      setPickerStep(null);
    }
    if (event.type === 'dismissed') {
      return;
    }
    if (!selected) {
      return;
    }
    setEditDueAt((prev) => mergeDatePart(prev, selected));
    if (Platform.OS === 'android') {
      setTimeout(() => setPickerStep('time'), 80);
    }
  }, []);

  const onTimePicked = useCallback((event: DateTimePickerEvent, selected?: Date) => {
    if (Platform.OS === 'android') {
      setPickerStep(null);
    }
    if (event.type === 'dismissed') {
      return;
    }
    if (!selected) {
      return;
    }
    setEditDueAt((prev) => mergeTimePart(prev, selected));
  }, []);

  const pendingCount = todos.filter((t) => !t.done).length;
  const reminderChoices = useMemo(() => REMINDER_OPTIONS, []);

  const datePickerDisplay = Platform.OS === 'ios' ? 'inline' : 'default';
  const timePickerDisplay = Platform.OS === 'ios' ? 'spinner' : 'default';

  if (!ready) {
    return (
      <View className="rounded-[28px] bg-white p-5 shadow-sm">
        <Text className="text-sm font-semibold text-tandem-ink-soft">Cargando espacio de pareja…</Text>
      </View>
    );
  }

  return (
    <View className="rounded-[28px] bg-white p-5 shadow-sm">
      <View className="flex-row items-center justify-between">
        <View className="flex-1 pr-3">
          <Text className="text-lg font-black text-tandem-ink">Tareas compartidas</Text>
          <Text className="mt-0.5 text-xs font-semibold text-tandem-ink-soft">
            {pendingCount} pendiente{pendingCount === 1 ? '' : 's'} · toca el nombre para más datos
          </Text>
        </View>
        <Pressable
          accessibilityLabel="Crear tarea"
          accessibilityRole="button"
          className="h-12 w-12 items-center justify-center rounded-full bg-primary shadow-sm"
          onPress={() => setCreateOpen(true)}
        >
          <Text className="text-2xl font-black text-main-text">+</Text>
        </Pressable>
      </View>

      {error ? (
        <Text className="mt-3 text-center text-xs font-semibold text-red-500">{error}</Text>
      ) : null}

      {loading ? (
        <Text className="mt-3 text-center text-xs font-semibold text-tandem-ink-soft">Sincronizando…</Text>
      ) : null}

      <View className="mt-4 gap-2">
        {todos.map((todo: CoupleTodo) => (
          <View
            className="flex-row items-center gap-3 rounded-2xl bg-surface px-3 py-3.5"
            key={todo.id}
          >
            <Pressable
              accessibilityRole="checkbox"
              className={`h-6 w-6 items-center justify-center rounded-md border-2 ${
                todo.done ? 'border-primary bg-primary' : 'border-tandem-ink'
              }`}
              onPress={() => toggleTodo(todo)}
            >
              {todo.done ? <Text className="text-xs font-black text-main-text">✓</Text> : null}
            </Pressable>
            <Pressable
              accessibilityLabel="Abrir detalles de la tarea"
              accessibilityRole="button"
              className="min-h-[40px] flex-1 justify-center"
              onPress={() => setEditing(todo)}
            >
              <Text
                className={`text-sm font-bold leading-5 ${
                  todo.done ? 'text-tandem-ink-soft line-through' : 'text-tandem-ink'
                }`}
              >
                {todo.title}
              </Text>
              {(todo.dueAt || todo.place) && !todo.done ? (
                <Text className="mt-0.5 text-[10px] font-semibold text-tandem-ink-soft">
                  {[todo.dueAt ? 'fecha' : null, todo.place ? 'lugar' : null].filter(Boolean).join(' · ')}
                </Text>
              ) : null}
            </Pressable>
            <Pressable
              accessibilityLabel="Eliminar tarea"
              accessibilityRole="button"
              hitSlop={8}
              onPress={() => deleteTodo(todo.id)}
            >
              <Text className="text-lg font-black text-tandem-ink-soft">×</Text>
            </Pressable>
          </View>
        ))}
        {todos.length === 0 && !loading ? (
          <Text className="py-4 text-center text-xs font-semibold text-tandem-ink-soft">
            Toca + para añadir la primera. Se sincroniza al instante entre los dos.
          </Text>
        ) : null}
      </View>

      <Modal animationType="fade" onRequestClose={closeCreate} transparent visible={createOpen}>
        <View className="flex-1 justify-end">
          <Pressable className="absolute bottom-0 left-0 right-0 top-0 bg-black/40" onPress={closeCreate} />
          <KeyboardAvoidingView behavior={Platform.OS === 'ios' ? 'padding' : undefined}>
            <View className="rounded-t-[28px] bg-white px-5 pb-8 pt-6 shadow-lg">
              <Text className="text-xl font-black text-tandem-ink">Nueva tarea</Text>
              <Text className="mt-1 text-sm font-semibold text-tandem-ink-soft">
                Crea el nombre y luego toca la tarea para abrir el calendario, la hora y el lugar.
              </Text>
              <TextInput
                autoFocus
                className="mt-5 rounded-2xl bg-background px-4 py-3.5 text-base font-semibold text-tandem-ink"
                onChangeText={setCreateTitle}
                onSubmitEditing={handleCreate}
                placeholder="¿Qué hay que hacer?"
                placeholderTextColor="#6B5A6299"
                returnKeyType="done"
                value={createTitle}
              />
              <View className="mt-5 flex-row gap-3">
                <Pressable
                  accessibilityRole="button"
                  className="flex-1 items-center rounded-full border-2 border-tandem-ink/20 py-3.5"
                  onPress={closeCreate}
                >
                  <Text className="text-sm font-black text-tandem-ink">Cancelar</Text>
                </Pressable>
                <Pressable
                  accessibilityRole="button"
                  className={`flex-1 items-center rounded-full py-3.5 ${
                    createTitle.trim() ? 'bg-primary' : 'bg-surface'
                  }`}
                  disabled={!createTitle.trim()}
                  onPress={handleCreate}
                >
                  <Text
                    className={`text-sm font-black ${createTitle.trim() ? 'text-main-text' : 'text-tandem-ink-soft'}`}
                  >
                    Crear
                  </Text>
                </Pressable>
              </View>
            </View>
          </KeyboardAvoidingView>
        </View>
      </Modal>

      <Modal animationType="fade" onRequestClose={closeEdit} transparent visible={editing != null}>
        <View className="flex-1 justify-end">
          <Pressable className="absolute bottom-0 left-0 right-0 top-0 bg-black/40" onPress={closeEdit} />
          <KeyboardAvoidingView behavior={Platform.OS === 'ios' ? 'padding' : undefined}>
            <View className="max-h-[92%] rounded-t-[28px] bg-white pt-6 shadow-lg">
              <ScrollView
                className="px-5"
                keyboardShouldPersistTaps="handled"
                showsVerticalScrollIndicator={false}
              >
                <Text className="text-xl font-black text-tandem-ink">Detalles</Text>
                <Text className="mt-1 text-sm font-semibold text-tandem-ink-soft">
                  Calendario y reloj del sistema. El lugar se escribe a mano.
                </Text>

                <Text className="mb-1 mt-5 text-[11px] font-black uppercase tracking-[1px] text-tandem-ink-soft">
                  Título
                </Text>
                <TextInput
                  className="rounded-2xl bg-background px-4 py-3.5 text-base font-semibold text-tandem-ink"
                  onChangeText={setEditTitle}
                  placeholder="Nombre de la tarea"
                  placeholderTextColor="#6B5A6299"
                  value={editTitle}
                />

                <View className="mt-4 flex-row items-center justify-between rounded-2xl bg-surface px-3 py-3">
                  <View className="flex-1 pr-3">
                    <Text className="text-sm font-black text-tandem-ink">Fijar día y hora</Text>
                    <Text className="text-[11px] font-semibold text-tandem-ink-soft">
                      Abre el calendario y el reloj del móvil
                    </Text>
                  </View>
                  <Switch
                    accessibilityRole="switch"
                    trackColor={{ false: '#E8DDD8', true: '#EC4899AA' }}
                    value={editScheduleEnabled}
                    onValueChange={onScheduleToggle}
                  />
                </View>

                {editScheduleEnabled ? (
                  <View className="mt-3 gap-3">
                    <View className="rounded-2xl bg-background px-4 py-3">
                      <Text className="text-[10px] font-black uppercase tracking-[1px] text-tandem-ink-soft">
                        Día
                      </Text>
                      <Text className="mt-1 text-base font-black text-tandem-ink">
                        {formatDateHuman(editDueAt)}
                      </Text>
                      <Pressable
                        accessibilityRole="button"
                        className="mt-3 self-start rounded-full bg-primary px-4 py-2"
                        onPress={() => setPickerStep((s) => (s === 'date' ? null : 'date'))}
                      >
                        <Text className="text-xs font-black text-main-text">
                          {Platform.OS === 'ios' && pickerStep === 'date' ? 'Ocultar calendario' : 'Elegir día'}
                        </Text>
                      </Pressable>
                    </View>

                    <View className="rounded-2xl bg-background px-4 py-3">
                      <Text className="text-[10px] font-black uppercase tracking-[1px] text-tandem-ink-soft">
                        Hora
                      </Text>
                      <Text className="mt-1 text-base font-black text-tandem-ink">
                        {formatTimeHuman(editDueAt)}
                      </Text>
                      <Pressable
                        accessibilityRole="button"
                        className="mt-3 self-start rounded-full bg-primary px-4 py-2"
                        onPress={() => setPickerStep((s) => (s === 'time' ? null : 'time'))}
                      >
                        <Text className="text-xs font-black text-main-text">
                          {Platform.OS === 'ios' && pickerStep === 'time' ? 'Ocultar hora' : 'Elegir hora'}
                        </Text>
                      </Pressable>
                    </View>

                    {pickerStep === 'date' ? (
                      <View className="overflow-hidden rounded-2xl border border-tandem-ink/10">
                        <DateTimePicker
                          display={datePickerDisplay}
                          mode="date"
                          themeVariant="light"
                          value={editDueAt}
                          onChange={onDatePicked}
                        />
                      </View>
                    ) : null}

                    {pickerStep === 'time' ? (
                      <View className="items-center overflow-hidden rounded-2xl border border-tandem-ink/10">
                        <DateTimePicker
                          display={timePickerDisplay}
                          mode="time"
                          themeVariant="light"
                          value={editDueAt}
                          onChange={onTimePicked}
                        />
                      </View>
                    ) : null}
                  </View>
                ) : null}

                <Text className="mb-1 mt-5 text-[11px] font-black uppercase tracking-[1px] text-tandem-ink-soft">
                  Lugar (texto)
                </Text>
                <TextInput
                  className="rounded-2xl bg-background px-4 py-3.5 text-sm font-semibold text-tandem-ink"
                  onChangeText={setEditPlace}
                  placeholder="Ej. Café Central, cine…"
                  placeholderTextColor="#6B5A6299"
                  value={editPlace}
                />

                <View className="mt-4 flex-row items-center justify-between rounded-2xl bg-surface px-3 py-2">
                  <View className="flex-1 pr-3">
                    <Text className="text-sm font-black text-tandem-ink">Recordatorio</Text>
                    <Text className="text-[11px] font-semibold text-tandem-ink-soft">
                      Solo con día y hora activados
                    </Text>
                  </View>
                  <Switch
                    accessibilityRole="switch"
                    disabled={!editScheduleEnabled}
                    trackColor={{ false: '#E8DDD8', true: '#EC4899AA' }}
                    value={editReminder}
                    onValueChange={setEditReminder}
                  />
                </View>

                {editReminder && editScheduleEnabled ? (
                  <View className="mt-3 flex-row flex-wrap gap-2 pb-2">
                    {reminderChoices.map((opt) => (
                      <Pressable
                        accessibilityRole="button"
                        className={`rounded-full px-3 py-2 ${
                          editReminderMin === opt.minutes ? 'bg-primary' : 'bg-background'
                        }`}
                        key={opt.minutes}
                        onPress={() => setEditReminderMin(opt.minutes)}
                      >
                        <Text
                          className={`text-[11px] font-black ${
                            editReminderMin === opt.minutes ? 'text-main-text' : 'text-tandem-ink'
                          }`}
                        >
                          {opt.label}
                        </Text>
                      </Pressable>
                    ))}
                  </View>
                ) : null}

                <View className="mt-6 flex-row gap-3 pb-8">
                  <Pressable
                    accessibilityRole="button"
                    className="flex-1 items-center rounded-full border-2 border-tandem-ink/20 py-3.5"
                    onPress={closeEdit}
                  >
                    <Text className="text-sm font-black text-tandem-ink">Cerrar</Text>
                  </Pressable>
                  <Pressable
                    accessibilityRole="button"
                    className={`flex-1 items-center rounded-full py-3.5 ${
                      editTitle.trim() ? 'bg-primary' : 'bg-surface'
                    }`}
                    disabled={!editTitle.trim()}
                    onPress={handleSaveEdit}
                  >
                    <Text
                      className={`text-sm font-black ${editTitle.trim() ? 'text-main-text' : 'text-tandem-ink-soft'}`}
                    >
                      Guardar
                    </Text>
                  </Pressable>
                </View>
              </ScrollView>
            </View>
          </KeyboardAvoidingView>
        </View>
      </Modal>
    </View>
  );
}
