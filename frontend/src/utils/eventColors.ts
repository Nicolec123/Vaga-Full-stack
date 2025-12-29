import { ThemeColor, EventPriority } from '../types/Event';

export interface ColorScheme {
  bg: string;
  text: string;
  border?: string;
  hover?: string;
}

export const eventColors: Record<ThemeColor, ColorScheme> = {
  primary: {
    bg: 'bg-gradient-to-r from-blue-500 to-blue-600',
    text: 'text-white',
    border: 'border-blue-400',
    hover: 'hover:from-blue-600 hover:to-blue-700',
  },
  light: {
    bg: 'bg-gradient-to-r from-slate-200 to-slate-300',
    text: 'text-slate-800',
    border: 'border-slate-300',
    hover: 'hover:from-slate-300 hover:to-slate-400',
  },
  warning: {
    bg: 'bg-gradient-to-r from-amber-400 to-amber-500',
    text: 'text-amber-900',
    border: 'border-amber-300',
    hover: 'hover:from-amber-500 hover:to-amber-600',
  },
  danger: {
    bg: 'bg-gradient-to-r from-rose-500 to-rose-600',
    text: 'text-white',
    border: 'border-rose-400',
    hover: 'hover:from-rose-600 hover:to-rose-700',
  },
  success: {
    bg: 'bg-gradient-to-r from-emerald-500 to-emerald-600',
    text: 'text-white',
    border: 'border-emerald-400',
    hover: 'hover:from-emerald-600 hover:to-emerald-700',
  },
  info: {
    bg: 'bg-gradient-to-r from-cyan-400 to-cyan-500',
    text: 'text-cyan-900',
    border: 'border-cyan-300',
    hover: 'hover:from-cyan-500 hover:to-cyan-600',
  },
  purple: {
    bg: 'bg-gradient-to-r from-violet-500 to-violet-600',
    text: 'text-white',
    border: 'border-violet-400',
    hover: 'hover:from-violet-600 hover:to-violet-700',
  },
  indigo: {
    bg: 'bg-gradient-to-r from-indigo-500 to-indigo-600',
    text: 'text-white',
    border: 'border-indigo-400',
    hover: 'hover:from-indigo-600 hover:to-indigo-700',
  },
  teal: {
    bg: 'bg-gradient-to-r from-teal-500 to-teal-600',
    text: 'text-white',
    border: 'border-teal-400',
    hover: 'hover:from-teal-600 hover:to-teal-700',
  },
  pink: {
    bg: 'bg-gradient-to-r from-pink-500 to-pink-600',
    text: 'text-white',
    border: 'border-pink-400',
    hover: 'hover:from-pink-600 hover:to-pink-700',
  },
  orange: {
    bg: 'bg-gradient-to-r from-orange-500 to-orange-600',
    text: 'text-white',
    border: 'border-orange-400',
    hover: 'hover:from-orange-600 hover:to-orange-700',
  },
  lime: {
    bg: 'bg-gradient-to-r from-lime-500 to-lime-600',
    text: 'text-lime-900',
    border: 'border-lime-400',
    hover: 'hover:from-lime-600 hover:to-lime-700',
  },
  sky: {
    bg: 'bg-gradient-to-r from-sky-400 to-sky-500',
    text: 'text-sky-900',
    border: 'border-sky-300',
    hover: 'hover:from-sky-500 hover:to-sky-600',
  },
  fuchsia: {
    bg: 'bg-gradient-to-r from-fuchsia-500 to-fuchsia-600',
    text: 'text-white',
    border: 'border-fuchsia-400',
    hover: 'hover:from-fuchsia-600 hover:to-fuchsia-700',
  },
  emerald: {
    bg: 'bg-gradient-to-r from-emerald-400 to-emerald-500',
    text: 'text-emerald-900',
    border: 'border-emerald-300',
    hover: 'hover:from-emerald-500 hover:to-emerald-600',
  },
};

export const getEventColorClasses = (color: ThemeColor): ColorScheme => {
  return eventColors[color] || eventColors.primary;
};

export const themeColorOptions: { value: ThemeColor; label: string; preview: ColorScheme; icon?: string }[] = [
  { value: 'primary', label: 'Azul', preview: eventColors.primary },
  { value: 'indigo', label: 'Anil', preview: eventColors.indigo },
  { value: 'purple', label: 'Violeta', preview: eventColors.purple },
  { value: 'fuchsia', label: 'Fúcsia', preview: eventColors.fuchsia },
  { value: 'pink', label: 'Rosa', preview: eventColors.pink },
  { value: 'danger', label: 'Rosa Escuro', preview: eventColors.danger },
  { value: 'orange', label: 'Laranja', preview: eventColors.orange },
  { value: 'warning', label: 'Âmbar', preview: eventColors.warning },
  { value: 'lime', label: 'Lima', preview: eventColors.lime },
  { value: 'success', label: 'Verde', preview: eventColors.success },
  { value: 'emerald', label: 'Esmeralda', preview: eventColors.emerald },
  { value: 'teal', label: 'Verde-azulado', preview: eventColors.teal },
  { value: 'info', label: 'Ciano', preview: eventColors.info },
  { value: 'sky', label: 'Céu', preview: eventColors.sky },
  { value: 'light', label: 'Cinza', preview: eventColors.light },
];

/**
 * Favorite colors management functions
 * Uses localStorage to persist user preferences
 */

/**
 * Get list of favorite colors from localStorage
 */
export const getFavoriteColors = (): ThemeColor[] => {
  const stored = localStorage.getItem('favoriteColors');
  return stored ? JSON.parse(stored) : [];
};

/**
 * Toggle a color's favorite status
 */
export const toggleFavoriteColor = (color: ThemeColor): void => {
  const favorites = getFavoriteColors();
  const index = favorites.indexOf(color);
  
  if (index > -1) {
    favorites.splice(index, 1);
  } else {
    favorites.push(color);
  }
  
  localStorage.setItem('favoriteColors', JSON.stringify(favorites));
};

/**
 * Check if a color is marked as favorite
 */
export const isFavoriteColor = (color: ThemeColor): boolean => {
  return getFavoriteColors().includes(color);
};

/**
 * Priority configurations
 */
export interface PriorityConfig {
  label: string;
  color: string;
  bgColor: string;
}

export const priorityConfigs: Record<EventPriority, PriorityConfig> = {
  normal: {
    label: 'Normal',
    color: 'text-gray-600 dark:text-gray-400',
    bgColor: 'bg-gray-100 dark:bg-gray-700',
  },
  importante: {
    label: 'Importante',
    color: 'text-amber-600 dark:text-amber-400',
    bgColor: 'bg-amber-100 dark:bg-amber-900/30',
  },
  urgente: {
    label: 'Urgente',
    color: 'text-red-600 dark:text-red-400',
    bgColor: 'bg-red-100 dark:bg-red-900/30',
  },
  lembrete: {
    label: 'Lembrete',
    color: 'text-blue-600 dark:text-blue-400',
    bgColor: 'bg-blue-100 dark:bg-blue-900/30',
  },
  reuniao: {
    label: 'Reunião',
    color: 'text-purple-600 dark:text-purple-400',
    bgColor: 'bg-purple-100 dark:bg-purple-900/30',
  },
  pessoal: {
    label: 'Pessoal',
    color: 'text-emerald-600 dark:text-emerald-400',
    bgColor: 'bg-emerald-100 dark:bg-emerald-900/30',
  },
};
