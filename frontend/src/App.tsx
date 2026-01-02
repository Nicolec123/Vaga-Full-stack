import { useState, useEffect } from 'react';
import Calendar from './components/Calendar';
import EventModal from './components/EventModal';
import EventDetailsModal from './components/EventDetailsModal';
import ThemeToggle from './components/ThemeToggle';
import ConfirmDialog from './components/ConfirmDialog';
import { CalendarItemType, CreateCalendarItemDTO } from './types/Event';
import { calendarItemService } from './services/api';

/**
 * Estrutura de cache: { "2025-01": CalendarItemType[], "2025-02": CalendarItemType[], ... }
 * Sistema de cache por mês/ano 
 * Carrega apenas o mês atual na inicialização
 * Carrega outros meses sob demanda ao navegar
 */
type ItemsCache = Record<string, CalendarItemType[]>;

// Chave para localStorage
const CACHE_STORAGE_KEY = 'calendar_items_cache';

function App() {
  // Carrega cache do localStorage na inicialização
  const loadCacheFromStorage = (): ItemsCache => {
    try {
      const stored = localStorage.getItem(CACHE_STORAGE_KEY);
      if (stored) {
        return JSON.parse(stored);
      }
    } catch (error) {
      console.error('Erro ao carregar cache do localStorage:', error);
    }
    return {};
  };

  // Cache de itens organizado por mês/ano 
  const [itemsCache, setItemsCache] = useState<ItemsCache>(loadCacheFromStorage);
  // Rastreia o mês atual sendo visualizado
  const [currentMonth, setCurrentMonth] = useState<{ year: number; month: number }>(() => {
    const now = new Date();
    return { year: now.getFullYear(), month: now.getMonth() };
  });
  const [isEventModalOpen, setIsEventModalOpen] = useState(false);
  const [isDetailsModalOpen, setIsDetailsModalOpen] = useState(false);
  const [isDeleteConfirmOpen, setIsDeleteConfirmOpen] = useState(false);
  const [selectedDate, setSelectedDate] = useState<Date | undefined>();
  const [selectedItem, setSelectedItem] = useState<CalendarItemType | null>(null);
  const [isLoading, setIsLoading] = useState(true);
  const [error, setError] = useState<string | null>(null);

  // Gera chave de cache para um mês específico

  const getCacheKey = (year: number, month: number): string => {
    return `${year}-${String(month + 1).padStart(2, '0')}`;
  };

  /**
   * Obtém todos os itens do cache (mescla todos os meses em cache)
   * Usado para exibir no calendário
   */
  const getAllCachedItems = (): CalendarItemType[] => {
    return Object.values(itemsCache).flat();
  };

/**
 * Carrega os itens de um mês.
 * 
 * Usa cache para não buscar novamente meses
 * que já foram carregados.
 */

  const loadMonthData = async (year: number, month: number, showLoading = false) => {
    const cacheKey = getCacheKey(year, month);
    
    // Se já está em cache, não recarrega mas define loading como false
    if (itemsCache[cacheKey]) {
      if (showLoading) {
        setIsLoading(false);
      }
      return;
    }

    try {
      if (showLoading) {
        setIsLoading(true);
      }
      setError(null);
      // Busca apenas os itens do mês específico do backend
      const data = await calendarItemService.getAll(year, month);
      // Armazena no cache e salva no localStorage
      setItemsCache(prev => {
        const newCache = {
          ...prev,
          [cacheKey]: data
        };
        // Salva no localStorage
        try {
          localStorage.setItem(CACHE_STORAGE_KEY, JSON.stringify(newCache));
        } catch (error) {
          console.error('Erro ao salvar cache no localStorage:', error);
        }
        return newCache;
      });
    } catch (err: any) {
      setError(err.response?.data?.error || 'Erro ao carregar dados');
      console.error('Erro ao carregar dados do mês:', err);
    } finally {
      if (showLoading) {
        setIsLoading(false);
      }
    }
  };

  // Carrega mês atual ao montar o componente
  useEffect(() => {
    loadMonthData(currentMonth.year, currentMonth.month, true);
  }, []);

  /**
   * Handler para mudança de mês no calendário
   * Carrega o novo mês sob demanda se ainda não estiver em cache
   */
  const handleMonthChange = (year: number, month: number) => {
    setCurrentMonth({ year, month });
    loadMonthData(year, month, false);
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

 /**
 * Atualiza o cache quando um item é criado, atualizado ou removido.
 * 
 * No caso de update, também verifica se o item mudou de mês
 * para manter o cache consistente.
 */

  const updateCacheForItem = (item: CalendarItemType, action: 'create' | 'update' | 'delete', oldItem?: CalendarItemType) => {
    const itemDate = new Date(item.date + 'T00:00:00');
    const itemYear = itemDate.getFullYear();
    const itemMonth = itemDate.getMonth();
    const cacheKey = getCacheKey(itemYear, itemMonth);

    setItemsCache(prev => {
      const monthItems = prev[cacheKey] || [];
      let newCache: ItemsCache;
      
      if (action === 'delete') {
        // Remove de todos os meses (caso item esteja em cache)
        newCache = {};
        Object.keys(prev).forEach(key => {
          newCache[key] = prev[key].filter(i => i._id !== item._id);
        });
      } else if (action === 'update') {
        // Se item mudou de mês, remove do mês antigo e adiciona ao novo
        if (oldItem) {
          const oldDate = new Date(oldItem.date + 'T00:00:00');
          const oldYear = oldDate.getFullYear();
          const oldMonth = oldDate.getMonth();
          const oldCacheKey = getCacheKey(oldYear, oldMonth);
          
          // Se mês mudou, remove do mês antigo
          if (oldCacheKey !== cacheKey) {
            newCache = {
              ...prev,
              [oldCacheKey]: (prev[oldCacheKey] || []).filter(i => i._id !== item._id),
              [cacheKey]: [...monthItems.filter(i => i._id !== item._id), item]
            };
          } else {
            // Mesmo mês, apenas atualiza
            newCache = {
              ...prev,
              [cacheKey]: monthItems.map(i => i._id === item._id ? item : i)
            };
          }
        } else {
          // Mesmo mês, apenas atualiza
          newCache = {
            ...prev,
            [cacheKey]: monthItems.map(i => i._id === item._id ? item : i)
          };
        }
      } else { // create
        // Adiciona novo item ao cache do mês correspondente
        newCache = {
          ...prev,
          [cacheKey]: [...monthItems, item]
        };
      }

      // Salva no localStorage sempre que o cache é atualizado
      try {
        localStorage.setItem(CACHE_STORAGE_KEY, JSON.stringify(newCache));
      } catch (error) {
        console.error('Erro ao salvar cache no localStorage:', error);
      }

      return newCache;
    });
  };

  const handleSaveItem = async (data: CreateCalendarItemDTO, isNote: boolean) => {
    try {
      const newItem = await calendarItemService.create(data);
      // Atualiza cache ao criar
      updateCacheForItem(newItem, 'create');
      setIsEventModalOpen(false);
    } catch (err: any) {
      throw err; 
    }
  };

  const handleUpdateItem = async (id: string, data: Partial<CreateCalendarItemDTO>, isNote: boolean) => {
    try {
      // Obtém item antigo antes de atualizar para verificar se mês mudou
      const oldItem = getAllCachedItems().find(i => i._id === id);
      const updatedItem = await calendarItemService.update(id, data);
      // Atualiza cache ao editar 
      updateCacheForItem(updatedItem, 'update', oldItem);
      setIsEventModalOpen(false);
      setIsDetailsModalOpen(false);
    } catch (err: any) {
      throw err; 
    }
  };

  const handleDeleteItem = async (id: string, isNote: boolean) => {
    try {
      // Obtém item antes de excluir para saber qual cache atualizar
      const itemToDelete = getAllCachedItems().find(i => i._id === id);
      if (itemToDelete) {
        await calendarItemService.delete(id);
        // Atualiza cache ao excluir 
        updateCacheForItem(itemToDelete, 'delete');
      }
      setIsDetailsModalOpen(false);
      setIsEventModalOpen(false);
    } catch (err: any) {
      throw err; 
    }
  };

  const handleEditFromDetails = () => {
    setIsDetailsModalOpen(false);
    setSelectedDate(undefined);
    setIsEventModalOpen(true);
    // selectedItem is already set, so it will be used in the modal
  };

  const handleDeleteFromDetails = () => {
    // Abre o dialog de confirmação
    setIsDeleteConfirmOpen(true);
  };

  const confirmDeleteFromDetails = async () => {
    if (!selectedItem) return;
    const isNote = selectedItem.type === 'note';
    try {
      await handleDeleteItem(selectedItem._id, isNote);
      setIsDeleteConfirmOpen(false);
    } catch (err: any) {
      setError(err.response?.data?.error || `Erro ao excluir ${isNote ? 'nota' : 'evento'}`);
      setIsDeleteConfirmOpen(false);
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
            items={getAllCachedItems()}
            onDayClick={handleDayClick}
            onItemClick={handleItemClick}
            onMonthChange={handleMonthChange}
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

        {/* Confirm Delete Dialog */}
        <ConfirmDialog
          isOpen={isDeleteConfirmOpen}
          onClose={() => setIsDeleteConfirmOpen(false)}
          onConfirm={confirmDeleteFromDetails}
          title="Confirmar Exclusão"
          message={selectedItem ? `Tem certeza que deseja excluir ${selectedItem.type === 'note' ? 'esta nota' : 'este evento'}?` : ''}
          confirmText="Excluir"
          cancelText="Cancelar"
          variant="danger"
          icon={
            <svg className="w-8 h-8 text-red-600 dark:text-red-400" fill="none" stroke="currentColor" viewBox="0 0 24 24">
              <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M19 7l-.867 12.142A2 2 0 0116.138 21H7.862a2 2 0 01-1.995-1.858L5 7m5 4v6m4-6v6m1-10V4a1 1 0 00-1-1h-4a1 1 0 00-1 1v3M4 7h16" />
            </svg>
          }
        />
      </div>
    </div>
  );
}

export default App;

