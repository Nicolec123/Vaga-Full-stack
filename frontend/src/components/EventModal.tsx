import { useState, useEffect } from 'react';
import { CalendarItemType, CreateCalendarItemDTO, EventPriority } from '../types/Event';
import { formatDate, getMinDate, isValidEventDate, detectItemType, formatDateDisplay } from '../utils/calendarUtils';
import { useTheme } from '../contexts/ThemeContext';
import { 
  themeColorOptions, 
  toggleFavoriteColor, 
  isFavoriteColor,
  priorityConfigs
} from '../utils/eventColors';
import PriorityIcon from './PriorityIcon';
import ConfirmDialog from './ConfirmDialog';
import { calendarItemService } from '../services/api';

interface EventModalProps {
  isOpen: boolean;
  onClose: () => void;
  onSave: (data: CreateCalendarItemDTO, isNote: boolean) => Promise<void>;
  onUpdate?: (id: string, data: Partial<CreateCalendarItemDTO>, isNote: boolean) => Promise<void>;
  onDelete?: (id: string) => Promise<void>;
  selectedDate?: Date;
  item?: CalendarItemType | null;
  error?: string | null;
}

const EventModal = ({
  isOpen,
  onClose,
  onSave,
  onUpdate,
  onDelete,
  selectedDate,
  item,
  error: externalError,
}: EventModalProps) => {
  const { theme } = useTheme();
  const isEditingNote = item?.type === 'note';
  const [formData, setFormData] = useState<CreateCalendarItemDTO>({
    title: '',
    description: '',
    theme_color: 'primary',
    priority: 'normal',
    date: selectedDate ? formatDate(selectedDate) : formatDate(new Date()),
    ...(isEditingNote ? {} : { hour: new Date().toTimeString().slice(0, 5) }),
  });
  const [isLoading, setIsLoading] = useState(false);
  const [error, setError] = useState<string | null>(null);
  const [showAllColors, setShowAllColors] = useState(false);
  const [confirmUnfavorite, setConfirmUnfavorite] = useState<{ isOpen: boolean; color: string | null }>({
    isOpen: false,
    color: null,
  });
  const [favoriteUpdateKey, setFavoriteUpdateKey] = useState(0); // Force re-render when favorites change
  const [conflictEvent, setConflictEvent] = useState<CalendarItemType | null>(null);
  const [showDatePicker, setShowDatePicker] = useState(false);

  // Reset states and load item data when modal opens
  useEffect(() => {
    if (isOpen) {
      // Reset states when modal opens
      setIsLoading(false);
      setError(null);
      setConflictEvent(null);
      setShowDatePicker(false);
      
      // Load item data if editing
      if (item) {
        if (item.type === 'event') {
          setFormData({
            title: item.title,
            description: item.description,
            theme_color: item.theme_color,
            priority: item.priority,
            date: item.date,
            hour: item.hour,
          });
        } else {
          setFormData({
            title: item.title,
            description: item.description,
            theme_color: item.theme_color,
            priority: item.priority,
            date: item.date,
          });
        }
      } else if (selectedDate) {
        // If date is selected from calendar, use it and hide date picker
        setFormData(prev => ({
          ...prev,
          date: formatDate(selectedDate),
        }));
        setShowDatePicker(false);
      } else {
        // If no date selected, show date picker
        setShowDatePicker(true);
      }
      
      // Update favorites when modal opens
      setFavoriteUpdateKey(prev => prev + 1);
    }
  }, [item, selectedDate, isOpen]);

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    setError(null);
    
    // Auto-detect type based on date
    const itemType = detectItemType(formData.date);
    const isNote = itemType === 'note';
    
    // Validate date on frontend (allow past dates for notes)
    if (!isValidEventDate(formData.date, isNote)) {
      if (isNote) {
        setError('A data deve ser a partir de 2025');
      } else {
        setError('A data deve ser a partir de 2025 e não pode ser anterior ao mês atual');
      }
      return;
    }
    
    setIsLoading(true);

    try {
      if (item && onUpdate) {
        await onUpdate(item._id, formData, isNote);
        handleClose();
      } else {
        // Check time conflict only for events (not for notes)
        if (!isNote && formData.hour) {
          const conflict = await checkTimeConflict(formData.date, formData.hour);
          if (conflict) {
            setConflictEvent(conflict);
            setIsLoading(false);
            return;
          }
        }
        await onSave(formData, isNote);
        handleClose();
      }
    } catch (err: any) {
      setError(err.response?.data?.error || err.response?.data?.messages?.join(', ') || 'Erro ao salvar evento');
      setIsLoading(false);
    }
  };

  const checkTimeConflict = async (date: string, hour: string): Promise<CalendarItemType | null> => {
    try {
      const allItems = await calendarItemService.getAll();
      const conflict = allItems.find(
        e => e.type === 'event' && e.date === date && e.hour === hour && (!item || item.type !== 'event' || e._id !== item._id)
      );
      return conflict || null;
    } catch (error) {
      console.error('Erro ao verificar conflito de horário:', error);
      return null;
    }
  };

  const handleConfirmReplace = async () => {
    if (!conflictEvent) return;
    
    setIsLoading(true);
    try {
      // First delete the conflicting event
      await calendarItemService.delete(conflictEvent._id);
      
      // Then create the new event
      await onSave(formData, false);
      setConflictEvent(null);
      handleClose();
    } catch (err: any) {
      setError(err.response?.data?.error || 'Erro ao substituir evento');
      setIsLoading(false);
    }
  };

  const handleDelete = async () => {
    if (!item || !onDelete) return;
    
    const itemType = item.type === 'note' ? 'nota' : 'evento';
    if (!window.confirm(`Tem certeza que deseja excluir esta ${itemType}?`)) {
      return;
    }

    setIsLoading(true);
    try {
      await onDelete(item._id);
      handleClose();
    } catch (err: any) {
      setError(err.response?.data?.error || `Erro ao excluir ${itemType}`);
    } finally {
      setIsLoading(false);
    }
  };

  const handleClose = () => {
    setFormData({
      title: '',
      description: '',
      theme_color: 'primary',
      priority: 'normal',
      date: formatDate(new Date()),
      hour: new Date().toTimeString().slice(0, 5),
    });
    setError(null);
    setIsLoading(false);
    setShowAllColors(false);
    setConflictEvent(null);
    onClose();
  };

  const handleToggleFavorite = (color: string, e: React.MouseEvent) => {
    e.stopPropagation();
    const isFavorite = isFavoriteColor(color as any);
    
    if (isFavorite) {
      // If already favorite, show confirmation
      setConfirmUnfavorite({ isOpen: true, color });
    } else {
      // If not favorite, add directly
      toggleFavoriteColor(color as any);
      // Force re-render to update visually
      setFavoriteUpdateKey(prev => prev + 1);
    }
  };

  const handleConfirmUnfavorite = () => {
    if (confirmUnfavorite.color) {
      toggleFavoriteColor(confirmUnfavorite.color as any);
      // Force re-render para atualizar visualmente
      setFavoriteUpdateKey(prev => prev + 1);
    }
    setConfirmUnfavorite({ isOpen: false, color: null });
  };

  const favoriteColorsList = themeColorOptions.filter(color => isFavoriteColor(color.value));
  const otherColors = themeColorOptions.filter(color => !isFavoriteColor(color.value));
  
  // If there are favorites, show them first, then others (if showAllColors is true)
  const displayedColors = favoriteColorsList.length > 0 
    ? (showAllColors ? [...favoriteColorsList, ...otherColors] : favoriteColorsList)
    : themeColorOptions;

  if (!isOpen) return null;

  return (
    <div className="fixed inset-0 z-50 flex items-center justify-center bg-black bg-opacity-50 dark:bg-opacity-70">
      <div className="bg-white dark:bg-gray-800 rounded-lg shadow-xl w-full max-w-md mx-4 max-h-[90vh] overflow-y-auto transition-colors duration-300">
        <div className="p-6">
          {/* Header */}
          <div className="flex items-center justify-between mb-6">
            <h2 className="text-2xl font-bold text-gray-800 dark:text-white transition-colors">
              {(() => {
                const itemType = item ? item.type : detectItemType(formData.date || formatDate(new Date()));
                const isNote = itemType === 'note';
                if (item) {
                  return isNote ? '📝 Editar Nota' : 'Editar Evento';
                }
                return isNote ? '📝 Adicionar Nota' : 'Adicionar Evento';
              })()}
            </h2>
            <button
              onClick={handleClose}
              className="text-gray-400 dark:text-gray-500 hover:text-gray-600 dark:hover:text-gray-300 transition-colors"
              aria-label="Fechar"
            >
              <svg className="w-6 h-6" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M6 18L18 6M6 6l12 12" />
              </svg>
            </button>
          </div>

          {/* Error Message */}
          {(error || externalError) && (
            <div className="mb-4 p-3 bg-red-50 dark:bg-red-900/20 border border-red-200 dark:border-red-800 rounded-lg text-red-700 dark:text-red-300 text-sm transition-colors">
              {error || externalError}
            </div>
          )}

          {/* Form */}
          <form onSubmit={handleSubmit} className="space-y-4">
            {/* Title */}
            <div>
              <label htmlFor="title" className="block text-sm font-medium text-gray-700 dark:text-gray-300 mb-1 transition-colors">
                Título *
              </label>
              <input
                type="text"
                id="title"
                value={formData.title}
                onChange={(e) => setFormData({ ...formData, title: e.target.value })}
                className="w-full px-3 py-2 border border-gray-300 dark:border-gray-600 bg-white dark:bg-gray-700 text-gray-900 dark:text-white rounded-lg focus:ring-2 focus:ring-blue-500 focus:border-transparent transition-colors"
                required
                maxLength={100}
              />
            </div>

            {/* Description */}
            <div>
              <label htmlFor="description" className="block text-sm font-medium text-gray-700 dark:text-gray-300 mb-1 transition-colors">
                Descrição (opcional)
              </label>
              <textarea
                id="description"
                value={formData.description || ''}
                onChange={(e) => setFormData({ ...formData, description: e.target.value || undefined })}
                className="w-full px-3 py-2 border border-gray-300 dark:border-gray-600 bg-white dark:bg-gray-700 text-gray-900 dark:text-white rounded-lg focus:ring-2 focus:ring-blue-500 focus:border-transparent resize-none transition-colors"
                rows={4}
                maxLength={250}
                placeholder="Adicione uma descrição (opcional, máximo 250 caracteres)"
              />
            </div>

            {/* Date */}
            {(!selectedDate || showDatePicker) && (
              <div className="date-input-wrapper">
                <label htmlFor="date" className="block text-sm font-medium text-gray-700 dark:text-gray-300 mb-1 transition-colors">
                  Data *
                </label>
                <div className="relative">
                  <input
                    type="date"
                    id="date"
                    value={formData.date}
                    min={(() => {
                      const itemType = item ? item.type : detectItemType(formData.date || formatDate(new Date()));
                      const isNote = itemType === 'note';
                      const today = new Date();
                      const currentYear = today.getFullYear();
                      
                      if (currentYear < 2025) {
                        return '2025-01-01';
                      }
                      
                      if (isNote) {
                        return formatDate(new Date(currentYear, 0, 1)); // Primeiro dia do ano atual
                      }
                      
                      return getMinDate();
                    })()}
                    onChange={(e) => setFormData({ ...formData, date: e.target.value })}
                    className="w-full px-4 py-3 border-2 border-gray-300 dark:border-gray-600 bg-white dark:bg-gray-700 text-gray-900 dark:text-white rounded-xl focus:ring-2 focus:ring-blue-500 focus:border-blue-500 transition-all shadow-sm hover:border-gray-400 dark:hover:border-gray-500 cursor-pointer font-medium"
                    style={{
                      colorScheme: theme === 'dark' ? 'dark' : 'light'
                    }}
                    required
                  />
                  <div className="absolute right-3 top-1/2 -translate-y-1/2 pointer-events-none z-0">
                    <svg className="w-5 h-5 text-gray-400 dark:text-gray-500" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                      <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M8 7V3m8 4V3m-9 8h10M5 21h14a2 2 0 002-2V7a2 2 0 00-2-2H5a2 2 0 00-2 2v12a2 2 0 002 2z" />
                    </svg>
                  </div>
                </div>
                <p className="text-xs text-gray-500 dark:text-gray-400 mt-2 transition-colors">
                  {(() => {
                    const itemType = item ? item.type : detectItemType(formData.date || formatDate(new Date()));
                    const isNote = itemType === 'note';
                    return isNote 
                      ? '📝 Notas podem ser criadas em qualquer mês do ano atual' 
                      : `📅 Data mínima: ${getMinDate()}`;
                  })()}
                </p>
              </div>
            )}
            
            {/* Date Display (when already selected) */}
            {selectedDate && !showDatePicker && (
              <div>
                <label className="block text-sm font-medium text-gray-700 dark:text-gray-300 mb-1 transition-colors">
                  Data Selecionada
                </label>
                <div className="w-full px-4 py-3 border-2 border-blue-500 dark:border-blue-400 bg-blue-50 dark:bg-blue-900/20 text-blue-900 dark:text-blue-100 rounded-xl flex items-center justify-between shadow-sm">
                  <div className="flex items-center gap-2">
                    <svg className="w-5 h-5" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                      <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M8 7V3m8 4V3m-9 8h10M5 21h14a2 2 0 002-2V7a2 2 0 00-2-2H5a2 2 0 00-2 2v12a2 2 0 002 2z" />
                    </svg>
                    <span className="font-semibold">{formatDateDisplay(formData.date)}</span>
                  </div>
                  <button
                    type="button"
                    onClick={() => setShowDatePicker(true)}
                    className="text-blue-600 dark:text-blue-400 hover:text-blue-800 dark:hover:text-blue-300 transition-colors text-sm font-medium px-3 py-1 rounded-lg hover:bg-blue-100 dark:hover:bg-blue-900/30"
                  >
                    Alterar
                  </button>
                </div>
              </div>
            )}

            {/* Hour */}
            {(() => {
              const itemType = item ? item.type : detectItemType(formData.date || formatDate(new Date()));
              const isNote = itemType === 'note';
              if (isNote) return null; // Don't show hour field for notes
              return (
                <div className="time-input-wrapper">
                  <label htmlFor="hour" className="block text-sm font-medium text-gray-700 dark:text-gray-300 mb-1 transition-colors">
                    Hora *
                  </label>
                  <div className="relative">
                    <input
                      type="time"
                      id="hour"
                      value={'hour' in formData ? formData.hour : ''}
                      onChange={(e) => setFormData({ ...formData, hour: e.target.value })}
                      className="w-full px-4 py-3 border-2 border-gray-300 dark:border-gray-600 bg-white dark:bg-gray-700 text-gray-900 dark:text-white rounded-xl focus:ring-2 focus:ring-blue-500 focus:border-blue-500 transition-all shadow-sm hover:border-gray-400 dark:hover:border-gray-500 cursor-pointer font-medium text-lg"
                      style={{
                        colorScheme: theme === 'dark' ? 'dark' : 'light'
                      }}
                      required
                    />
                    <div className="absolute right-3 top-1/2 -translate-y-1/2 pointer-events-none z-0">
                      <svg className="w-5 h-5 text-gray-400 dark:text-gray-500" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                        <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M12 8v4l3 3m6-3a9 9 0 11-18 0 9 9 0 0118 0z" />
                      </svg>
                    </div>
                  </div>
                </div>
              );
            })()}

            {/* Priority */}
            <div>
              <label className="block text-sm font-medium text-gray-700 dark:text-gray-300 mb-2 transition-colors">
                Prioridade / Categoria *
              </label>
              <div className="grid grid-cols-3 gap-2">
                {(Object.keys(priorityConfigs) as EventPriority[]).map((priority) => {
                  const config = priorityConfigs[priority];
                  const isSelected = formData.priority === priority;
                  return (
                    <button
                      key={priority}
                      type="button"
                      onClick={() => setFormData({ ...formData, priority })}
                      className={`p-3 rounded-lg border-2 transition-all transform ${
                        isSelected
                          ? 'border-gray-800 dark:border-gray-300 ring-2 ring-gray-400 dark:ring-gray-500 scale-105 shadow-md'
                          : 'border-gray-200 dark:border-gray-600 hover:border-gray-400 dark:hover:border-gray-500'
                      } ${config.bgColor}`}
                    >
                      <div className="flex flex-col items-center gap-1">
                        <PriorityIcon priority={priority} className="w-5 h-5" />
                        <span className={`text-xs font-medium ${config.color}`}>{config.label}</span>
                      </div>
                    </button>
                  );
                })}
              </div>
            </div>

            {/* Theme Color */}
            <div>
              <div className="flex items-center justify-between mb-2">
                <label className="block text-sm font-medium text-gray-700 dark:text-gray-300 transition-colors">
                  Cor do Tema *
                </label>
                {favoriteColorsList.length > 0 && !showAllColors && (
                  <button
                    type="button"
                    onClick={() => setShowAllColors(true)}
                    className="text-xs px-3 py-1.5 rounded-md transition-colors bg-blue-100 dark:bg-blue-900/30 text-blue-700 dark:text-blue-400 hover:bg-blue-200 dark:hover:bg-blue-900/50 flex items-center gap-1"
                  >
                    <svg className="w-3 h-3" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                      <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M19 9l-7 7-7-7" />
                    </svg>
                    Mostrar mais cores
                  </button>
                )}
                {favoriteColorsList.length > 0 && showAllColors && (
                  <button
                    type="button"
                    onClick={() => setShowAllColors(false)}
                    className="text-xs px-3 py-1.5 rounded-md transition-colors bg-gray-100 dark:bg-gray-700 text-gray-600 dark:text-gray-400 hover:bg-gray-200 dark:hover:bg-gray-600 flex items-center gap-1"
                  >
                    <svg className="w-3 h-3" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                      <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M5 15l7-7 7 7" />
                    </svg>
                    Mostrar menos
                  </button>
                )}
              </div>
              {favoriteColorsList.length > 0 && !showAllColors && (
                <div className="mb-2">
                  <p className="text-xs text-gray-500 dark:text-gray-400 mb-1">
                    ⭐ Cores favoritas ({favoriteColorsList.length})
                  </p>
                </div>
              )}
              <div className="grid grid-cols-3 sm:grid-cols-4 gap-3 max-h-64 overflow-y-auto p-1" key={favoriteUpdateKey}>
                {displayedColors.map((color) => {
                  const isSelected = formData.theme_color === color.value;
                  const isFavorite = isFavoriteColor(color.value);
                  return (
                    <div key={`${color.value}-${favoriteUpdateKey}`} className="relative">
                      <button
                        type="button"
                        onClick={() => setFormData({ ...formData, theme_color: color.value })}
                        className={`w-full p-3 rounded-xl border-2 transition-all transform ${
                          isSelected
                            ? 'border-gray-800 dark:border-gray-300 ring-2 ring-gray-400 dark:ring-gray-500 scale-105 shadow-lg'
                            : 'border-gray-200 dark:border-gray-600 hover:border-gray-400 dark:hover:border-gray-500 hover:scale-105'
                        }`}
                      >
                        <div className={`w-full h-10 rounded-lg ${color.preview.bg} ${color.preview.text} flex items-center justify-center font-medium text-xs shadow-sm`}>
                          {color.label}
                        </div>
                      </button>
                      <button
                        type="button"
                        onClick={(e) => handleToggleFavorite(color.value, e)}
                        className={`absolute -top-1 -right-1 p-1 rounded-full transition-all ${
                          isFavorite
                            ? 'bg-yellow-400 dark:bg-yellow-500 text-yellow-900 shadow-md'
                            : 'bg-gray-200 dark:bg-gray-600 text-gray-500 hover:bg-gray-300 dark:hover:bg-gray-500'
                        }`}
                        title={isFavorite ? 'Remover dos favoritos' : 'Adicionar aos favoritos'}
                      >
                        <svg className="w-3 h-3" fill="currentColor" viewBox="0 0 20 20">
                          <path d="M9.049 2.927c.3-.921 1.603-.921 1.902 0l1.07 3.292a1 1 0 00.95.69h3.462c.969 0 1.371 1.24.588 1.81l-2.8 2.034a1 1 0 00-.364 1.118l1.07 3.292c.3.921-.755 1.688-1.54 1.118l-2.8-2.034a1 1 0 00-1.175 0l-2.8 2.034c-.784.57-1.838-.197-1.539-1.118l1.07-3.292a1 1 0 00-.364-1.118L2.98 8.72c-.783-.57-.38-1.81.588-1.81h3.461a1 1 0 00.951-.69l1.07-3.292z" />
                        </svg>
                      </button>
                    </div>
                  );
                })}
              </div>
            </div>

            {/* Action Buttons */}
            <div className="flex gap-3 pt-4">
              {item && onDelete && (
                <button
                  type="button"
                  onClick={handleDelete}
                  disabled={isLoading}
                  className="flex-1 px-4 py-2 bg-red-500 dark:bg-red-600 text-white rounded-lg hover:bg-red-600 dark:hover:bg-red-700 transition-colors disabled:opacity-50 disabled:cursor-not-allowed"
                >
                  Excluir
                </button>
              )}
              <button
                type="button"
                onClick={handleClose}
                disabled={isLoading}
                className="flex-1 px-4 py-2 bg-gray-200 dark:bg-gray-700 text-gray-700 dark:text-gray-200 rounded-lg hover:bg-gray-300 dark:hover:bg-gray-600 transition-colors disabled:opacity-50 disabled:cursor-not-allowed"
              >
                Cancelar
              </button>
              <button
                type="submit"
                disabled={isLoading}
                className="flex-1 px-4 py-2 bg-blue-500 dark:bg-blue-600 text-white rounded-lg hover:bg-blue-600 dark:hover:bg-blue-700 transition-colors disabled:opacity-50 disabled:cursor-not-allowed"
              >
                {(() => {
                  const itemType = item ? item.type : detectItemType(formData.date || formatDate(new Date()));
                  const isNote = itemType === 'note';
                  if (isLoading) return 'Salvando...';
                  if (item) return isNote ? 'Atualizar Nota' : 'Atualizar';
                  return isNote ? 'Criar Nota' : 'Criar';
                })()}
              </button>
            </div>
          </form>
        </div>
      </div>

      {/* Confirm Unfavorite Dialog */}
      <ConfirmDialog
        isOpen={confirmUnfavorite.isOpen}
        onClose={() => setConfirmUnfavorite({ isOpen: false, color: null })}
        onConfirm={handleConfirmUnfavorite}
        title="Remover dos Favoritos?"
        message="Tem certeza que deseja remover esta cor dos seus favoritos?"
        confirmText="Remover"
        cancelText="Cancelar"
        icon={
          <svg className="w-8 h-8 text-yellow-600 dark:text-yellow-400" fill="currentColor" viewBox="0 0 20 20">
            <path d="M9.049 2.927c.3-.921 1.603-.921 1.902 0l1.07 3.292a1 1 0 00.95.69h3.462c.969 0 1.371 1.24.588 1.81l-2.8 2.034a1 1 0 00-.364 1.118l1.07 3.292c.3.921-.755 1.688-1.54 1.118l-2.8-2.034a1 1 0 00-1.175 0l-2.8 2.034c-.784.57-1.838-.197-1.539-1.118l1.07-3.292a1 1 0 00-.364-1.118L2.98 8.72c-.783-.57-.38-1.81.588-1.81h3.461a1 1 0 00.951-.69l1.07-3.292z" />
          </svg>
        }
      />

      {/* Confirm Replace Event Dialog */}
      <ConfirmDialog
        isOpen={conflictEvent !== null}
        onClose={() => setConflictEvent(null)}
        onConfirm={handleConfirmReplace}
        title="Conflito de Horário"
        message={conflictEvent ? `Já existe um evento neste horário: "${conflictEvent.title}" - ${conflictEvent.description}\n\nDeseja substituir este evento pelo novo?` : ''}
        confirmText="Substituir"
        cancelText="Cancelar"
        icon={
          <svg className="w-8 h-8 text-red-600 dark:text-red-400" fill="none" stroke="currentColor" viewBox="0 0 24 24">
            <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M12 9v2m0 4h.01m-6.938 4h13.856c1.54 0 2.502-1.667 1.732-3L13.732 4c-.77-1.333-2.694-1.333-3.464 0L3.34 16c-.77 1.333.192 3 1.732 3z" />
          </svg>
        }
      />
    </div>
  );
};

export default EventModal;

