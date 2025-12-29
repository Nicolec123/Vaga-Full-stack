export type ThemeColor = 
  | 'primary' | 'light' | 'warning' | 'danger' | 'success' | 'info' | 'purple'
  | 'indigo' | 'teal' | 'pink' | 'orange' | 'lime' | 'sky' | 'fuchsia' | 'emerald';

export type EventPriority = 'normal' | 'importante' | 'urgente' | 'lembrete' | 'reuniao' | 'pessoal';

export type ItemType = 'event' | 'note';

export interface CalendarItemType {
  _id: string;
  title: string;
  description?: string; // Opcional
  theme_color: ThemeColor;
  priority: EventPriority;
  type: ItemType;
  date: string; // YYYY-MM-DD format
  hour?: string; // Optional - required only for events
  created_at: string;
  updated_at: string;
}

export interface CreateCalendarItemDTO {
  title: string;
  description?: string; // Opcional
  theme_color: ThemeColor;
  priority: EventPriority;
  type?: ItemType; // Optional - will be auto-detected based on date
  date: string;
  hour?: string; // Optional - required only for events
}

// Mantido para compatibilidade (aliases)
export type EventType = CalendarItemType;
export interface CreateEventDTO extends CreateCalendarItemDTO {}

