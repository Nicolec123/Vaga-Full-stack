import { useState, useEffect } from 'react';
import { CalendarItemType } from '../types/Event';
import { 
  getDaysInMonth, 
  getFirstDayOfMonth, 
  formatDate, 
  getMonthName, 
  getWeekDayNames,
  isToday,
  isValidEventDate
} from '../utils/calendarUtils';
import { getEventColorClasses, priorityConfigs } from '../utils/eventColors';
import PriorityIcon from './PriorityIcon';
import EventsPopup from './EventsPopup';

interface CalendarProps {
  items: CalendarItemType[];
  onDayClick: (date: Date) => void;
  onItemClick: (item: CalendarItemType) => void;
  onMonthChange?: (year: number, month: number) => void;
}

const Calendar = ({ items, onDayClick, onItemClick, onMonthChange }: CalendarProps) => {
  const [currentDate, setCurrentDate] = useState(new Date());
  
  // Notifica o componente pai quando o mês muda
  // Permite que o App.tsx carregue os dados do novo mês sob demanda
  useEffect(() => {
    if (onMonthChange) {
      onMonthChange(currentDate.getFullYear(), currentDate.getMonth());
    }
  }, [currentDate, onMonthChange]);
  const [eventsPopup, setEventsPopup] = useState<{ isOpen: boolean; events: CalendarItemType[]; date: string }>({
    isOpen: false,
    events: [],
    date: '',
  });

  // Atualiza eventos do popup quando items mudam 
  useEffect(() => {
    if (eventsPopup.isOpen && eventsPopup.date) {
      const dayItems = items.filter(item => item.date === eventsPopup.date);
      setEventsPopup(prev => ({
        ...prev,
        events: dayItems
      }));
    }
  }, [items, eventsPopup.isOpen, eventsPopup.date]);

  const daysInMonth = getDaysInMonth(currentDate);
  const firstDay = getFirstDayOfMonth(currentDate);
  const weekDays = getWeekDayNames();

  const goToPreviousMonth = () => {
    setCurrentDate(new Date(currentDate.getFullYear(), currentDate.getMonth() - 1, 1));
  };

  const goToNextMonth = () => {
    setCurrentDate(new Date(currentDate.getFullYear(), currentDate.getMonth() + 1, 1));
  };

  const goToToday = () => {
    setCurrentDate(new Date());
  };

  const getItemsForDay = (day: number): CalendarItemType[] => {
    const date = new Date(currentDate.getFullYear(), currentDate.getMonth(), day);
    const dateString = formatDate(date);
    return items.filter(item => item.date === dateString);
  };

  const getDayDate = (day: number): Date => {
    return new Date(currentDate.getFullYear(), currentDate.getMonth(), day);
  };

  const isDayValid = (day: number): boolean => {
    const dayDate = getDayDate(day);
    const dateString = formatDate(dayDate);
    return isValidEventDate(dateString, false);
  };
  
  // Check if day allows creating notes (previous months of current year)
  const isDayValidForNote = (day: number): boolean => {
    const dayDate = getDayDate(day);
    const dateString = formatDate(dayDate);
    // Notes can be in previous months of current year
    return isValidEventDate(dateString, true);
  };

  const handleDayClick = (day: number) => {
    const dayDate = getDayDate(day);
    // Allow click if valid for event OR note
    if (isDayValid(day) || isDayValidForNote(day)) {
      onDayClick(dayDate);
    }
  };

  // Priorities in order of importance
  const priorityOrder: Record<string, number> = {
    'urgente': 1,
    'reuniao': 2,
    'importante': 3,
    'lembrete': 4,
    'pessoal': 5,
    'normal': 6,
  };

  const getPriorityValue = (priority: string): number => {
    return priorityOrder[priority] || 999;
  };

  const getDisplayedEvents = (dayItems: CalendarItemType[]): { displayed: CalendarItemType[]; hidden: CalendarItemType[] } => {
    if (dayItems.length <= 2) {
      return { displayed: dayItems, hidden: [] };
    }

    // Sort items by priority and then by hour (if event) or creation date
    const sortedItems = [...dayItems].sort((a, b) => {
      const priorityDiff = getPriorityValue(a.priority) - getPriorityValue(b.priority);
      if (priorityDiff !== 0) return priorityDiff;
      // If both are events, sort by hour
      if (a.type === 'event' && b.type === 'event') {
        const hourA = a.hour || '';
        const hourB = b.hour || '';
        return hourA.localeCompare(hourB);
      }
      // If one is note and other is event, event comes first
      if (a.type === 'event' && b.type === 'note') return -1;
      if (a.type === 'note' && b.type === 'event') return 1;
      // If both are notes, keep order
      return 0;
    });

    // Check if there are priority items (urgent, meeting, important)
    const priorityItems = sortedItems.filter(item => 
      item.priority === 'urgente' || item.priority === 'reuniao' || item.priority === 'importante'
    );

    if (priorityItems.length > 0) {
      // If there are priority items, show first and hide others
      return {
        displayed: [priorityItems[0]],
        hidden: sortedItems.filter(item => item._id !== priorityItems[0]._id),
      };
    }

    // If no priority items, show first 2
    return {
      displayed: sortedItems.slice(0, 2),
      hidden: sortedItems.slice(2),
    };
  };

  const renderCalendarDays = () => {
    const days = [];
    
    // Empty cells for days before the first day of the month
    for (let i = 0; i < firstDay; i++) {
      days.push(
        <div key={`empty-${i}`} className="h-24 border border-gray-200 dark:border-gray-700 bg-gray-50 dark:bg-gray-900/50 transition-colors"></div>
      );
    }

    // Days of the month
    for (let day = 1; day <= daysInMonth; day++) {
      const dayDate = getDayDate(day);
      const dayItems = getItemsForDay(day);
      const isTodayDate = isToday(dayDate);
      const isValid = isDayValid(day);
      
      // Find the item with highest priority to define the container color
      const getHighestPriorityItem = (items: CalendarItemType[]): CalendarItemType | null => {
        if (items.length === 0) return null;
        
        const sortedByPriority = [...items].sort((a, b) => {
          return getPriorityValue(a.priority) - getPriorityValue(b.priority);
        });
        
        return sortedByPriority[0];
      };
      
      const highestPriorityItem = getHighestPriorityItem(dayItems);
      
      let priorityBgClass = '';
      if (highestPriorityItem && !isTodayDate && dayItems.length > 0) {
        // Apply subtle background color based on hierarchical priority
        switch (highestPriorityItem.priority) {
          case 'urgente':
            priorityBgClass = 'bg-red-100/70 dark:bg-red-900/25 border-red-300/60 dark:border-red-800/40';
            break;
          case 'importante':
            priorityBgClass = 'bg-amber-100/70 dark:bg-amber-900/25 border-amber-300/60 dark:border-amber-800/40';
            break;
          case 'reuniao':
            priorityBgClass = 'bg-purple-100/70 dark:bg-purple-900/25 border-purple-300/60 dark:border-purple-800/40';
            break;
          case 'lembrete':
            priorityBgClass = 'bg-blue-100/70 dark:bg-blue-900/25 border-blue-300/60 dark:border-blue-800/40';
            break;
          case 'pessoal':
            priorityBgClass = 'bg-emerald-100/70 dark:bg-emerald-900/25 border-emerald-300/60 dark:border-emerald-800/40';
            break;
          case 'normal':
            priorityBgClass = 'bg-gray-100/70 dark:bg-gray-800/25 border-gray-300/60 dark:border-gray-700/40';
            break;
          default:
            priorityBgClass = '';
        }
      }

      days.push(
        <div
          key={day}
          className={`h-24 border p-2 transition-colors ${
            isValid || isDayValidForNote(day)
              ? 'cursor-pointer hover:bg-gray-50 dark:hover:bg-gray-700/50' 
              : 'cursor-not-allowed opacity-50 bg-gray-100 dark:bg-gray-900/30'
          } ${
            isTodayDate 
              ? 'bg-blue-50 dark:bg-blue-900/30 border-blue-300 dark:border-blue-600' 
              : priorityBgClass || 'border-gray-200 dark:border-gray-700'
          }`}
          onClick={() => handleDayClick(day)}
        >
          <div className={`text-sm font-medium mb-1 transition-colors flex items-center gap-1 ${
            isTodayDate 
              ? 'text-blue-600 dark:text-blue-400 font-bold' 
              : 'text-gray-700 dark:text-gray-300'
          }`}>
            <span>{day}</span>
            {highestPriorityItem && (
              <PriorityIcon 
                priority={highestPriorityItem.priority} 
                className="w-3.5 h-3.5 flex-shrink-0" 
              />
            )}
          </div>
          <div className="space-y-1">
            {(() => {
              const { displayed, hidden } = getDisplayedEvents(dayItems);
              const dateString = formatDate(dayDate);
              
              return (
                <>
                  {displayed.map((item) => {
                    const colors = getEventColorClasses(item.theme_color);
                    const priority = priorityConfigs[item.priority];
                    const isPriority = item.priority === 'urgente' || item.priority === 'reuniao' || item.priority === 'importante';
                    const isNote = item.type === 'note';
                    
                    return (
                      <div
                        key={item._id}
                        className={`text-xs px-2 py-1 rounded-md truncate cursor-pointer transition-all ${isNote ? 'shadow-none border-dashed opacity-75' : 'shadow-sm'} ${colors.bg} ${colors.text} ${colors.hover} border ${colors.border || 'border-transparent'} flex items-center gap-1.5`}
                        onClick={(e) => {
                          e.stopPropagation();
                          onItemClick(item);
                        }}
                        title={`${isNote ? '📝 Nota' : priority.label}: ${item.title}`}
                      >
                        {isNote ? (
                          <svg className="w-4 h-4 flex-shrink-0" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                            <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M11 5H6a2 2 0 00-2 2v11a2 2 0 002 2h11a2 2 0 002-2v-5m-1.414-9.414a2 2 0 112.828 2.828L11.828 15H9v-2.828l8.586-8.586z" />
                          </svg>
                        ) : (
                          <div className={`flex-shrink-0 ${isPriority ? 'scale-125 drop-shadow-sm' : 'scale-110'} transition-all`}>
                            <PriorityIcon priority={item.priority} className={isPriority ? 'w-4.5 h-4.5' : 'w-4 h-4'} />
                          </div>
                        )}
                        {!isNote && 'hour' in item && <span className="font-medium">{item.hour}</span>}
                        <span className="truncate break-words overflow-hidden">{isNote ? '📝 ' : ''}{item.title}</span>
                      </div>
                    );
                  })}
                  {hidden.length > 0 && (
                    <button
                      onClick={(e) => {
                        e.stopPropagation();
                        setEventsPopup({ isOpen: true, events: hidden as any, date: dateString });
                      }}
                      className="w-full text-xs px-2 py-1 rounded-md bg-gray-200 dark:bg-gray-700 text-gray-700 dark:text-gray-300 hover:bg-gray-300 dark:hover:bg-gray-600 transition-colors font-medium text-center"
                    >
                      +{hidden.length} {hidden.length === 1 ? 'tarefa' : 'tarefas'}
                    </button>
                  )}
                </>
              );
            })()}
          </div>
        </div>
      );
    }

    return days;
  };

  return (
    <div className="bg-white dark:bg-gray-800 rounded-lg shadow-lg p-6 transition-colors duration-300">
      {/* Calendar Header */}
      <div className="flex items-center justify-between mb-6">
        <button
          onClick={goToPreviousMonth}
          className="p-2 rounded-lg hover:bg-gray-100 dark:hover:bg-gray-700 transition-colors"
          aria-label="Previous month"
        >
          <svg className="w-6 h-6 text-gray-600 dark:text-gray-300" fill="none" stroke="currentColor" viewBox="0 0 24 24">
            <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M15 19l-7-7 7-7" />
          </svg>
        </button>
        
        <div className="flex items-center gap-4">
          <h2 className="text-2xl font-bold text-gray-800 dark:text-white capitalize transition-colors">
            {getMonthName(currentDate)}
          </h2>
          <button
            onClick={goToToday}
            className="px-4 py-2 text-sm font-medium text-blue-600 dark:text-blue-400 hover:bg-blue-50 dark:hover:bg-blue-900/30 rounded-lg transition-colors"
          >
            Hoje
          </button>
        </div>

        <button
          onClick={goToNextMonth}
          className="p-2 rounded-lg hover:bg-gray-100 dark:hover:bg-gray-700 transition-colors"
          aria-label="Next month"
        >
          <svg className="w-6 h-6 text-gray-600 dark:text-gray-300" fill="none" stroke="currentColor" viewBox="0 0 24 24">
            <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M9 5l7 7-7 7" />
          </svg>
        </button>
      </div>

      {/* Week Days Header */}
      <div className="grid grid-cols-7 gap-0 mb-2">
        {weekDays.map((day) => (
          <div
            key={day}
            className="text-center text-sm font-semibold text-gray-600 dark:text-gray-400 py-2 transition-colors"
          >
            {day}
          </div>
        ))}
      </div>

      {/* Calendar Grid */}
      <div className="grid grid-cols-7 gap-0">
        {renderCalendarDays()}
      </div>

      {/* Events Popup */}
      <EventsPopup
        isOpen={eventsPopup.isOpen}
        onClose={() => setEventsPopup({ isOpen: false, events: [], date: '' })}
        events={eventsPopup.events}
        date={eventsPopup.date}
        onItemClick={onItemClick}
      />
    </div>
  );
};

export default Calendar;

