import { CalendarItemType } from '../types/Event';
import { getEventColorClasses, priorityConfigs } from '../utils/eventColors';
import PriorityIcon from './PriorityIcon';
import { formatDateDisplay } from '../utils/calendarUtils';

interface EventsPopupProps {
  isOpen: boolean;
  onClose: () => void;
  events: CalendarItemType[];
  date: string;
  onItemClick?: (item: CalendarItemType) => void;
}

const EventsPopup = ({ isOpen, onClose, events, date, onItemClick }: EventsPopupProps) => {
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
                  <div 
                    className="flex-1 min-w-0 overflow-hidden cursor-pointer"
                    onClick={() => onItemClick && onItemClick(item)}
                  >
                    <div className="flex items-center gap-2 mb-1">
                      <div className="flex-shrink-0 w-5 h-5 bg-white dark:bg-gray-700 border-2 border-black dark:border-white rounded flex items-center justify-center">
                        {isNote ? (
                          <svg className="w-3 h-3 text-black dark:text-white" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                            <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M11 5H6a2 2 0 00-2 2v11a2 2 0 002 2h11a2 2 0 002-2v-5m-1.414-9.414a2 2 0 112.828 2.828L11.828 15H9v-2.828l8.586-8.586z" />
                          </svg>
                        ) : (
                          <div className="text-black dark:text-white [&_span]:text-black [&_span]:dark:text-white [&_svg]:text-black [&_svg]:dark:text-white">
                            <PriorityIcon priority={item.priority} className="w-3 h-3" />
                          </div>
                        )}
                      </div>
                      <span className="font-semibold text-sm break-words overflow-wrap-anywhere min-w-0">{item.title}</span>
                    </div>
                    {item.description && (
                      <p className="text-xs opacity-90 mb-1 break-words overflow-wrap-anywhere word-break-break-word">{item.description}</p>
                    )}
                    <div className="flex items-center gap-3 text-xs opacity-80">
                      {!isNote && 'hour' in item && <span>🕐 {item.hour}</span>}
                      <span className={`px-2 py-0.5 rounded font-medium ${priority.bgColor} ${priority.color}`}>
                        {isNote ? '📝 Nota' : priority.label}
                      </span>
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

