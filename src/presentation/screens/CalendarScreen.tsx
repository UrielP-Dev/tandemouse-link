import { useState } from 'react';
import {
  ActivityIndicator,
  Modal,
  Pressable,
  ScrollView,
  Text,
  TextInput,
  View,
} from 'react-native';
import { useSafeAreaInsets } from 'react-native-safe-area-context';
import { useAuthContext } from '../context/AuthContext';
import { useEvents } from '../hooks/useEvents';
import { useTabBarBottomPadding } from '../hooks/useTabBarBottomPadding';

const DAYS = ['Dom', 'Lun', 'Mar', 'Mié', 'Jue', 'Vie', 'Sáb'];
const MONTHS = [
  'Enero','Febrero','Marzo','Abril','Mayo','Junio',
  'Julio','Agosto','Septiembre','Octubre','Noviembre','Diciembre',
];

function toISO(year: number, month: number, day: number): string {
  return `${year}-${String(month + 1).padStart(2, '0')}-${String(day).padStart(2, '0')}`;
}

function todayISO(): string {
  const d = new Date();
  return toISO(d.getFullYear(), d.getMonth(), d.getDate());
}

export function CalendarScreen() {
  const { user } = useAuthContext();
  const insets = useSafeAreaInsets();
  const bottomPad = useTabBarBottomPadding();
  const { events, loading, add, remove } = useEvents(user?.coupleId, user?.uid);

  const now = new Date();
  const [year, setYear] = useState(now.getFullYear());
  const [month, setMonth] = useState(now.getMonth());
  const [selectedDate, setSelectedDate] = useState<string>(todayISO());
  const [showModal, setShowModal] = useState(false);
  const [newTitle, setNewTitle] = useState('');
  const [newDesc, setNewDesc] = useState('');

  // Build calendar grid
  const firstDow = new Date(year, month, 1).getDay();
  const daysInMonth = new Date(year, month + 1, 0).getDate();
  const cells: (number | null)[] = [
    ...Array(firstDow).fill(null),
    ...Array.from({ length: daysInMonth }, (_, i) => i + 1),
  ];
  while (cells.length % 7 !== 0) cells.push(null);

  const eventsByDate = events.reduce<Record<string, typeof events>>((acc, ev) => {
    if (!acc[ev.date]) acc[ev.date] = [];
    acc[ev.date].push(ev);
    return acc;
  }, {});

  const today = todayISO();
  const selectedEvents = eventsByDate[selectedDate] ?? [];

  function prevMonth() {
    if (month === 0) { setYear(y => y - 1); setMonth(11); }
    else setMonth(m => m - 1);
  }
  function nextMonth() {
    if (month === 11) { setYear(y => y + 1); setMonth(0); }
    else setMonth(m => m + 1);
  }

  function handleAddEvent() {
    if (!newTitle.trim()) return;
    add(newTitle.trim(), selectedDate, newDesc.trim());
    setNewTitle('');
    setNewDesc('');
    setShowModal(false);
  }

  return (
    <View className="flex-1 bg-background">
      <ScrollView
        className="flex-1"
        contentContainerStyle={{
          paddingTop: insets.top + 16,
          paddingBottom: bottomPad,
          paddingHorizontal: 20,
        }}
        showsVerticalScrollIndicator={false}
      >
        <Text className="text-2xl font-black text-main-text">Calendario</Text>
        <Text className="mt-1 text-sm font-semibold text-tandem-ink-soft">
          Citas y momentos compartidos.
        </Text>

        {/* Month navigator */}
        <View className="mt-6 rounded-[28px] bg-white p-4 shadow-sm">
          <View className="mb-4 flex-row items-center justify-between">
            <Pressable
              className="h-9 w-9 items-center justify-center rounded-full bg-surface"
              onPress={prevMonth}
            >
              <Text className="text-base font-black text-tandem-ink">‹</Text>
            </Pressable>
            <Text className="text-base font-black text-main-text">
              {MONTHS[month]} {year}
            </Text>
            <Pressable
              className="h-9 w-9 items-center justify-center rounded-full bg-surface"
              onPress={nextMonth}
            >
              <Text className="text-base font-black text-tandem-ink">›</Text>
            </Pressable>
          </View>

          {/* Day headers */}
          <View className="mb-1 flex-row">
            {DAYS.map((d) => (
              <View className="flex-1 items-center" key={d}>
                <Text className="text-[10px] font-black uppercase tracking-wider text-tandem-ink-soft">
                  {d}
                </Text>
              </View>
            ))}
          </View>

          {/* Calendar grid */}
          {Array.from({ length: cells.length / 7 }, (_, row) => (
            <View className="flex-row" key={row}>
              {cells.slice(row * 7, row * 7 + 7).map((day, col) => {
                if (!day) return <View className="flex-1 p-1" key={col} />;
                const iso = toISO(year, month, day);
                const isToday = iso === today;
                const isSelected = iso === selectedDate;
                const hasEvents = !!eventsByDate[iso]?.length;
                return (
                  <Pressable
                    className="flex-1 items-center p-1"
                    key={col}
                    onPress={() => setSelectedDate(iso)}
                  >
                    <View
                      className={`h-8 w-8 items-center justify-center rounded-full ${
                        isSelected ? 'bg-primary' : isToday ? 'bg-secondary' : 'bg-transparent'
                      }`}
                    >
                      <Text
                        className={`text-sm font-black ${
                          isSelected ? 'text-main-text' : 'text-tandem-ink'
                        }`}
                      >
                        {day}
                      </Text>
                    </View>
                    {hasEvents && (
                      <View className="mt-0.5 h-1 w-1 rounded-full bg-primary" />
                    )}
                  </Pressable>
                );
              })}
            </View>
          ))}
        </View>

        {/* Selected day events */}
        <View className="mt-4 rounded-[28px] bg-white p-5 shadow-sm">
          <View className="mb-3 flex-row items-center justify-between">
            <Text className="text-sm font-black text-tandem-ink">
              {selectedDate === today ? 'Hoy' : selectedDate}
            </Text>
            <Pressable
              className="rounded-full bg-primary px-4 py-1.5"
              onPress={() => setShowModal(true)}
            >
              <Text className="text-xs font-black text-main-text">+ Evento</Text>
            </Pressable>
          </View>

          {loading ? (
            <ActivityIndicator color="#F2BED1" />
          ) : selectedEvents.length === 0 ? (
            <Text className="text-center text-xs font-semibold text-tandem-ink-soft">
              Sin eventos este día
            </Text>
          ) : (
            <View className="gap-2">
              {selectedEvents.map((ev) => (
                <View
                  className="flex-row items-center gap-3 rounded-2xl bg-surface px-4 py-3"
                  key={ev.id}
                >
                  <View className="h-2 w-2 rounded-full bg-primary" />
                  <View className="flex-1">
                    <Text className="text-sm font-black text-tandem-ink">{ev.title}</Text>
                    {ev.description ? (
                      <Text className="mt-0.5 text-xs text-tandem-ink-soft">{ev.description}</Text>
                    ) : null}
                  </View>
                  <Pressable onPress={() => remove(ev.id)}>
                    <Text className="text-base font-black text-tandem-ink-soft">×</Text>
                  </Pressable>
                </View>
              ))}
            </View>
          )}
        </View>
      </ScrollView>

      {/* Modal añadir evento */}
      <Modal animationType="slide" transparent visible={showModal}>
        <Pressable
          className="flex-1 justify-end bg-black/40"
          onPress={() => setShowModal(false)}
        >
          <Pressable
            className="rounded-t-[32px] bg-white p-6"
            onPress={(e) => e.stopPropagation()}
          >
            <Text className="mb-4 text-lg font-black text-main-text">
              Nuevo evento — {selectedDate}
            </Text>
            <TextInput
              autoFocus
              className="mb-3 rounded-2xl bg-background px-4 py-3.5 text-sm font-semibold text-tandem-ink"
              onChangeText={setNewTitle}
              placeholder="Título del evento"
              placeholderTextColor="#6B5A6280"
              value={newTitle}
            />
            <TextInput
              className="mb-4 rounded-2xl bg-background px-4 py-3.5 text-sm font-semibold text-tandem-ink"
              onChangeText={setNewDesc}
              placeholder="Descripción (opcional)"
              placeholderTextColor="#6B5A6280"
              value={newDesc}
            />
            <Pressable
              className="items-center rounded-3xl bg-primary py-4"
              onPress={handleAddEvent}
              style={({ pressed }) => ({ opacity: pressed ? 0.82 : 1 })}
            >
              <Text className="text-base font-black text-main-text">Guardar evento</Text>
            </Pressable>
            <View style={{ height: insets.bottom + 8 }} />
          </Pressable>
        </Pressable>
      </Modal>
    </View>
  );
}
