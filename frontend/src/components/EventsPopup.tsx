import { CalendarItemType } from '../types/Event';
import { getEventColorClasses, priorityConfigs } from '../utils/eventColors';
import PriorityIcon from './PriorityIcon';
import { formatDateDisplay } from '../utils/calendarUtils';

interface EventsPopupProps {
  isOpen: boolean;
  onClose: () => void;
  events: CalendarItemType[];
  date: string;
}

const EventsPopup = ({ isOpen, onClose, events, date }: EventsPopupProps) => {
  if (!isOpen || events.length === 0) return null;

  return (
    <div className="fixed inset-0 z-50 flex items-center justify-center bg-black bg-opacity-50 dark:bg-opacity-70 backdrop-blur-sm">
      <div className="bg-white dark:bg-gray-800 rounded-lg shadow-xl w-full max-w-md mx-4 max-h-[80vh] overflow-y-auto transition-colors duration-300">
        <div className="p-6">
          {/* Header */}
          <div className="flex items-center justify-between mb-4">
            <div>
              <h2 className="text-xl font-bold text-gray-800 dark:text-white transition-colors">
                Eventos do Dia
              </h2>
              <p className="text-sm text-gray-500 dark:text-gray-400 mt-1">
                {formatDateDisplay(date)}
              </p>
            </div>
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

          {/* Events List */}
          <div className="space-y-2">
            {events.map((item) => {
              const colors = getEventColorClasses(item.theme_color);
              const priority = priorityConfigs[item.priority];
              const isNote = item.type === 'note';
              
              return (
                <div
                  key={item._id}
                  className={`p-3 rounded-lg border-2 ${colors.bg} ${colors.text} ${colors.border || 'border-transparent'} shadow-sm ${isNote ? 'border-dashed opacity-75' : ''}`}
                >
                  <div className="flex items-start justify-between gap-2">
                    <div className="flex-1 min-w-0 overflow-hidden">
                      <div className="flex items-center gap-2 mb-1">
                        {isNote ? (
                          <svg className="w-4 h-4 text-gray-500 dark:text-gray-400 flex-shrink-0" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                            <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M15.232 5.232l3.536 3.536m-2.036-5.036a2.5 2.5 0 113.536 3.536L6.5 21.036H3v-3.572L16.732 3.732z" />
                          </svg>
                        ) : (
                          <PriorityIcon priority={item.priority} className="w-4 h-4 flex-shrink-0" />
                        )}
                        <span className="font-semibold text-sm break-words overflow-wrap-anywhere min-w-0">{item.title}</span>
                      </div>
                      {item.description && (
                        <p className="text-xs opacity-90 mb-1 break-words overflow-wrap-anywhere word-break-break-word">{item.description}</p>
                      )}
                      <div className="flex items-center gap-3 text-xs opacity-80">
                        {!isNote && 'hour' in item && <span>🕐 {item.hour}</span>}
                        <span className={`px-2 py-0.5 rounded ${priority.bgColor} ${priority.color}`}>
                          {isNote ? '📝 Nota' : priority.label}
                        </span>
                      </div>
                    </div>
                  </div>
                </div>
              );
            })}
          </div>
        </div>
      </div>
    </div>
  );
};

export default EventsPopup;

