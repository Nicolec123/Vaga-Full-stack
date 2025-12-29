import { useState, useEffect } from 'react';
import Calendar from './components/Calendar';
import EventModal from './components/EventModal';
import EventDetailsModal from './components/EventDetailsModal';
import ThemeToggle from './components/ThemeToggle';
import { CalendarItemType, CreateCalendarItemDTO } from './types/Event';
import { calendarItemService } from './services/api';

function App() {
  const [items, setItems] = useState<CalendarItemType[]>([]);
  const [isEventModalOpen, setIsEventModalOpen] = useState(false);
  const [isDetailsModalOpen, setIsDetailsModalOpen] = useState(false);
  const [selectedDate, setSelectedDate] = useState<Date | undefined>();
  const [selectedItem, setSelectedItem] = useState<CalendarItemType | null>(null);
  const [isLoading, setIsLoading] = useState(true);
  const [error, setError] = useState<string | null>(null);

  useEffect(() => {
    loadData();
  }, []);

  const loadData = async () => {
    try {
      setIsLoading(true);
      setError(null);
      const data = await calendarItemService.getAll();
      setItems(data);
    } catch (err: any) {
      setError(err.response?.data?.error || 'Erro ao carregar dados');
      console.error('Error loading data:', err);
    } finally {
      setIsLoading(false);
    }
  };

  const handleAddEvent = () => {
    setSelectedItem(null);
    setSelectedDate(undefined);
    setIsEventModalOpen(true);
  };

  const handleDayClick = (date: Date) => {
    setSelectedDate(date);
    setSelectedItem(null);
    setIsEventModalOpen(true);
  };

  const handleItemClick = (item: CalendarItemType) => {
    setSelectedItem(item);
    setIsDetailsModalOpen(true);
  };

  const handleSaveItem = async (data: CreateCalendarItemDTO, isNote: boolean) => {
    try {
      await calendarItemService.create(data);
      await loadData();
      setIsEventModalOpen(false);
    } catch (err: any) {
      throw err; // Let the modal handle the error
    }
  };

  const handleUpdateItem = async (id: string, data: Partial<CreateCalendarItemDTO>, isNote: boolean) => {
    try {
      await calendarItemService.update(id, data);
      await loadData();
      setIsEventModalOpen(false);
      setIsDetailsModalOpen(false);
    } catch (err: any) {
      throw err; // Let the modal handle the error
    }
  };

  const handleDeleteItem = async (id: string, isNote: boolean) => {
    try {
      await calendarItemService.delete(id);
      await loadData();
      setIsDetailsModalOpen(false);
      setIsEventModalOpen(false);
    } catch (err: any) {
      throw err; // Let the modal handle the error
    }
  };

  const handleEditFromDetails = () => {
    setIsDetailsModalOpen(false);
    setSelectedDate(undefined);
    setIsEventModalOpen(true);
    // selectedItem is already set, so it will be used in the modal
  };

  const handleDeleteFromDetails = async () => {
    if (!selectedItem) return;
    const isNote = selectedItem.type === 'note';
    if (!window.confirm(`Tem certeza que deseja excluir esta ${isNote ? 'nota' : 'evento'}?`)) {
      return;
    }
    try {
      await handleDeleteItem(selectedItem._id, isNote);
    } catch (err: any) {
      setError(err.response?.data?.error || `Erro ao excluir ${isNote ? 'nota' : 'evento'}`);
    }
  };

  return (
    <div className="min-h-screen bg-gradient-to-br from-blue-50 via-white to-purple-50 dark:from-gray-900 dark:via-gray-800 dark:to-gray-900 transition-colors duration-300">
      <div className="container mx-auto px-4 py-8">
        {/* Header */}
        <div className="mb-8 flex items-start justify-between">
          <div>
            <h1 className="text-4xl font-bold text-gray-800 dark:text-white mb-2 transition-colors">
              Calendário de Eventos
            </h1>
            <p className="text-gray-600 dark:text-gray-300 transition-colors">
              Gerencie seus eventos de forma simples e eficiente
            </p>
          </div>
          <ThemeToggle />
        </div>

        {/* Error Banner */}
        {error && (
          <div className="mb-6 p-4 bg-red-50 dark:bg-red-900/20 border border-red-200 dark:border-red-800 rounded-lg text-red-700 dark:text-red-300 transition-colors">
            <div className="flex items-center justify-between">
              <span>{error}</span>
              <button
                onClick={() => setError(null)}
                className="text-red-500 dark:text-red-400 hover:text-red-700 dark:hover:text-red-300 transition-colors"
              >
                <svg className="w-5 h-5" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                  <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M6 18L18 6M6 6l12 12" />
                </svg>
              </button>
            </div>
          </div>
        )}

        {/* Add Event Button */}
        <div className="mb-6 flex justify-end">
          <button
            onClick={handleAddEvent}
            className="px-6 py-3 bg-blue-500 dark:bg-blue-600 text-white rounded-lg hover:bg-blue-600 dark:hover:bg-blue-700 transition-colors shadow-lg hover:shadow-xl flex items-center gap-2 font-medium"
          >
            <svg className="w-5 h-5" fill="none" stroke="currentColor" viewBox="0 0 24 24">
              <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M12 4v16m8-8H4" />
            </svg>
            Adicionar Evento
          </button>
        </div>

        {/* Calendar */}
        {isLoading ? (
          <div className="flex items-center justify-center h-96">
            <div className="text-gray-500 dark:text-gray-400 text-lg transition-colors">
              Carregando...
            </div>
          </div>
        ) : (
          <Calendar
            items={items}
            onDayClick={handleDayClick}
            onItemClick={handleItemClick}
          />
        )}

        {/* Modals */}
        <EventModal
          isOpen={isEventModalOpen}
          onClose={() => {
            setIsEventModalOpen(false);
            setSelectedDate(undefined);
            setSelectedItem(null);
          }}
          onSave={(data, isNote) => handleSaveItem(data, isNote)}
          onUpdate={(id, data, isNote) => handleUpdateItem(id, data, isNote)}
          onDelete={selectedItem ? () => handleDeleteItem(selectedItem._id, selectedItem.type === 'note') : undefined}
          selectedDate={selectedDate}
          item={selectedItem}
        />

        <EventDetailsModal
          isOpen={isDetailsModalOpen}
          onClose={() => {
            setIsDetailsModalOpen(false);
            setSelectedItem(null);
          }}
          item={selectedItem}
          onEdit={handleEditFromDetails}
          onDelete={handleDeleteFromDetails}
        />
      </div>
    </div>
  );
}

export default App;

