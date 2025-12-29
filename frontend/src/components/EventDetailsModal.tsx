import { CalendarItemType } from '../types/Event';
import { formatDateDisplay } from '../utils/calendarUtils';
import { getEventColorClasses, priorityConfigs } from '../utils/eventColors';
import PriorityIcon from './PriorityIcon';

interface EventDetailsModalProps {
  isOpen: boolean;
  onClose: () => void;
  item: CalendarItemType | null;
  onEdit: () => void;
  onDelete: () => void;
}

const EventDetailsModal = ({ isOpen, onClose, item, onEdit, onDelete }: EventDetailsModalProps) => {
  if (!isOpen || !item) return null;

  const colors = getEventColorClasses(item.theme_color);
  const priority = priorityConfigs[item.priority];
  const isNote = item.type === 'note';

  return (
    <div className="fixed inset-0 z-50 flex items-center justify-center bg-black bg-opacity-50 dark:bg-opacity-70">
      <div className="bg-white dark:bg-gray-800 rounded-lg shadow-xl w-full max-w-md mx-4 transition-colors duration-300 overflow-hidden">
        <div className="p-6 overflow-hidden">
          {/* Header */}
          <div className="flex items-center justify-between mb-6">
            <h2 className="text-2xl font-bold text-gray-800 dark:text-white transition-colors">
              {isNote ? '📝 Detalhes da Nota' : 'Detalhes do Evento'}
            </h2>
            <button
              onClick={onClose}
              className="text-gray-400 dark:text-gray-500 hover:text-gray-600 dark:hover:text-gray-300 transition-colors"
              aria-label="Fechar"
            >
              <svg className="w-6 h-6" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M6 18L18 6M6 6l12 12" />
              </svg>
            </button>
          </div>

          {/* Event Content */}
          <div className="space-y-4">
            {/* Type, Priority and Color Indicators */}
            <div className="flex items-center gap-4 flex-wrap">
              {isNote && (
                <div className="flex items-center gap-2">
                  <svg className="w-5 h-5 text-gray-600 dark:text-gray-400" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                    <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M11 5H6a2 2 0 00-2 2v11a2 2 0 002 2h11a2 2 0 002-2v-5m-1.414-9.414a2 2 0 112.828 2.828L11.828 15H9v-2.828l8.586-8.586z" />
                  </svg>
                  <span className="text-sm font-medium px-2 py-1 rounded-md bg-gray-100 dark:bg-gray-700 text-gray-700 dark:text-gray-300">
                    📝 Nota
                  </span>
                </div>
              )}
              <div className="flex items-center gap-2">
                <PriorityIcon priority={item.priority} className="w-5 h-5" />
                <span className={`text-sm font-medium px-2 py-1 rounded-md ${priority.bgColor} ${priority.color}`}>
                  {priority.label}
                </span>
              </div>
              <div className="flex items-center gap-2">
                <div className={`w-4 h-4 rounded-full ${colors.bg} ${colors.border ? `border ${colors.border}` : ''} shadow-sm`}></div>
                <span className="text-sm text-gray-500 dark:text-gray-400 transition-colors">Cor do tema</span>
              </div>
            </div>

            {/* Title */}
            <div className="overflow-hidden">
              <h3 className="text-lg font-semibold text-gray-800 dark:text-white mb-1 transition-colors break-words overflow-wrap-anywhere">{item.title}</h3>
            </div>

            {/* Description */}
            {item.description && (
              <div className="overflow-hidden">
                <p className="text-gray-600 dark:text-gray-300 whitespace-pre-wrap break-words overflow-wrap-anywhere word-break-break-word transition-colors max-w-full">{item.description}</p>
              </div>
            )}

            {/* Date and Time */}
            <div className={`grid ${isNote ? 'grid-cols-1' : 'grid-cols-2'} gap-4 pt-4 border-t border-gray-200 dark:border-gray-700`}>
              <div>
                <p className="text-sm text-gray-500 dark:text-gray-400 mb-1 transition-colors">Data</p>
                <p className="text-gray-800 dark:text-white font-medium transition-colors">{formatDateDisplay(item.date)}</p>
              </div>
              {!isNote && 'hour' in item && (
                <div>
                  <p className="text-sm text-gray-500 dark:text-gray-400 mb-1 transition-colors">Hora</p>
                  <p className="text-gray-800 dark:text-white font-medium transition-colors">{item.hour}</p>
                </div>
              )}
            </div>
          </div>

          {/* Action Buttons */}
          <div className="flex gap-3 mt-6 pt-6 border-t border-gray-200 dark:border-gray-700">
            <button
              onClick={onDelete}
              className="flex-1 px-4 py-2 bg-red-500 dark:bg-red-600 text-white rounded-lg hover:bg-red-600 dark:hover:bg-red-700 transition-colors"
            >
              Excluir
            </button>
            <button
              onClick={onEdit}
              className="flex-1 px-4 py-2 bg-blue-500 dark:bg-blue-600 text-white rounded-lg hover:bg-blue-600 dark:hover:bg-blue-700 transition-colors"
            >
              Editar
            </button>
          </div>
        </div>
      </div>
    </div>
  );
};

export default EventDetailsModal;

