export type ThemeColor = 
  | 'primary' | 'light' | 'warning' | 'danger' | 'success' | 'info' | 'purple'
  | 'indigo' | 'teal' | 'pink' | 'orange' | 'lime' | 'sky' | 'fuchsia' | 'emerald';

export type EventPriority = 'normal' | 'importante' | 'urgente' | 'lembrete' | 'reuniao' | 'pessoal';

export type ItemType = 'event' | 'note';

/**
 * Calendar item type (unified for events and notes)
 */
export interface CalendarItemType {
  _id: string;
  title: string;
  description?: string; // Optional field
  theme_color: ThemeColor;
  priority: EventPriority;
  type: ItemType;
  date: string; // YYYY-MM-DD format
  hour?: string; // Optional - required only for events
  created_at: Date;
  updated_at: Date;
}

/**
 * DTO for creating a calendar item
 */
export interface CreateCalendarItemDTO {
  title: string;
  description?: string; // Optional field
  theme_color: ThemeColor;
  priority: EventPriority;
  type?: ItemType; // Optional - will be auto-detected based on date
  date: string;
  hour?: string; // Optional - required only for events
}

// Kept for compatibility (aliases)
export type EventType = CalendarItemType;
export interface CreateEventDTO extends CreateCalendarItemDTO {}

