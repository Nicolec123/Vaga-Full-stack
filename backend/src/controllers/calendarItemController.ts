import { Request, Response } from 'express';
import CalendarItem, { ICalendarItem } from '../models/CalendarItem';
import { CreateCalendarItemDTO, ItemType } from '../types/Event';

/**
 * Get all calendar items (events and notes)
 * Returns items sorted by date and hour
 */
export const getAllItems = async (req: Request, res: Response): Promise<void> => {
  try {
    const items = await CalendarItem.find().sort({ date: 1, hour: 1 });
    res.json(items);
  } catch (error) {
    res.status(500).json({ error: 'Failed to fetch items', message: error instanceof Error ? error.message : 'Unknown error' });
  }
};

/**
 * Get a calendar item by ID
 */
export const getItemById = async (req: Request, res: Response): Promise<void> => {
  try {
    const item = await CalendarItem.findById(req.params.id);
    if (!item) {
      res.status(404).json({ error: 'Item not found' });
      return;
    }
    res.json(item);
  } catch (error) {
    res.status(500).json({ error: 'Failed to fetch item', message: error instanceof Error ? error.message : 'Unknown error' });
  }
};

/**
 * Validates date based on item type
 * Events: must be >= 2025 and >= current month of current year
 * Notes: must be >= 2025 (can be in past months of current year)
 */
const validateItemDate = (dateString: string, type: ItemType = 'event'): { valid: boolean; message?: string } => {
  const date = new Date(dateString + 'T00:00:00');
  const today = new Date();
  today.setHours(0, 0, 0, 0);
  const currentYear = today.getFullYear();
  const currentMonth = today.getMonth();
  
  if (isNaN(date.getTime())) {
    return { valid: false, message: 'Invalid date' };
  }
  
  if (date.getFullYear() < 2025) {
    return { valid: false, message: 'Date must be from year 2025 onwards' };
  }
  
  if (type === 'event') {
    // Events cannot be scheduled for past months of current year
    if (date.getFullYear() === currentYear) {
      if (date.getMonth() < currentMonth) {
        return { valid: false, message: 'Events cannot be scheduled for past months of the current year.' };
      }
    }
  } else if (type === 'note') {
    // Notes cannot be created for past years
    if (date.getFullYear() < currentYear) {
      return { valid: false, message: 'Notes cannot be created for past years.' };
    }
  }
  
  return { valid: true };
};

/**
 * Automatically detects item type based on date
 * Past dates = note, today or future = event
 */
const detectType = (dateString: string): ItemType => {
  const date = new Date(dateString + 'T00:00:00');
  const today = new Date();
  today.setHours(0, 0, 0, 0);
  
  if (date < today) {
    return 'note';
  }
  return 'event';
};

/**
 * Create a new calendar item (event or note)
 * Automatically detects type if not provided based on date
 */
export const createItem = async (req: Request, res: Response): Promise<void> => {
  try {
    const itemData: CreateCalendarItemDTO = req.body;
    
    // Validate required fields
    if (!itemData.title || !itemData.theme_color || !itemData.priority || !itemData.date) {
      res.status(400).json({ error: 'Title, theme color, priority, and date are required' });
      return;
    }
    
    // Auto-detect type if not provided
    const type = itemData.type || detectType(itemData.date);
    
    // Validate hour for events
    if (type === 'event' && !itemData.hour) {
      res.status(400).json({ error: 'Hour is required for events' });
      return;
    }
    
    // Validate date based on type
    const dateValidation = validateItemDate(itemData.date, type);
    if (!dateValidation.valid) {
      res.status(400).json({ error: dateValidation.message });
      return;
    }
    
    const itemToSave: any = {
      ...itemData,
      type: type,
      hour: type === 'note' ? undefined : itemData.hour
    };
    
    // Clean description if it's empty or only whitespace
    if (!itemToSave.description || !itemToSave.description.trim()) {
      itemToSave.description = undefined;
    } else {
      itemToSave.description = itemToSave.description.trim();
    }
    
    const item = new CalendarItem(itemToSave);
    const savedItem = await item.save();
    res.status(201).json(savedItem);
  } catch (error: any) {
    if (error.name === 'ValidationError') {
      const messages = Object.values(error.errors).map((err: any) => err.message);
      res.status(400).json({ error: 'Validation error', messages });
      return;
    }
    res.status(500).json({ error: 'Failed to create item', message: error.message });
  }
};

/**
 * Update an existing calendar item
 */
export const updateItem = async (req: Request, res: Response): Promise<void> => {
  try {
    const itemId = req.params.id;
    const itemData: Partial<CreateCalendarItemDTO> = req.body;
    
    // Check if item exists
    const existingItem = await CalendarItem.findById(itemId);
    if (!existingItem) {
      res.status(404).json({ error: 'Item not found' });
      return;
    }
    
    // Use provided type or keep existing
    const type = itemData.type || existingItem.type;
    const dateToValidate = itemData.date || existingItem.date;
    
    // Validate hour for events
    if (type === 'event' && !itemData.hour && !existingItem.hour) {
      res.status(400).json({ error: 'Hour is required for events' });
      return;
    }
    
    // Validate date based on type
    const dateValidation = validateItemDate(dateToValidate, type);
    if (!dateValidation.valid) {
      res.status(400).json({ error: dateValidation.message });
      return;
    }
    
    const updatedItemData: any = {
      ...itemData,
      type: type,
      hour: type === 'note' ? undefined : (itemData.hour || existingItem.hour)
    };
    
    // Clean description if it's empty or only whitespace
    if (updatedItemData.description !== undefined) {
      if (!updatedItemData.description || !updatedItemData.description.trim()) {
        updatedItemData.description = undefined;
      } else {
        updatedItemData.description = updatedItemData.description.trim();
      }
    }
    
    const item = await CalendarItem.findByIdAndUpdate(
      itemId,
      { ...updatedItemData, updated_at: new Date() },
      { new: true, runValidators: true }
    );
    
    if (!item) {
      res.status(404).json({ error: 'Item not found' });
      return;
    }
    
    res.json(item);
  } catch (error: any) {
    if (error.name === 'ValidationError') {
      const messages = Object.values(error.errors).map((err: any) => err.message);
      res.status(400).json({ error: 'Validation error', messages });
      return;
    }
    res.status(500).json({ error: 'Failed to update item', message: error.message });
  }
};

/**
 * Delete a calendar item by ID
 */
export const deleteItem = async (req: Request, res: Response): Promise<void> => {
  try {
    const item = await CalendarItem.findByIdAndDelete(req.params.id);
    if (!item) {
      res.status(404).json({ error: 'Item not found' });
      return;
    }
    res.json({ message: 'Item deleted successfully' });
  } catch (error) {
    res.status(500).json({ error: 'Failed to delete item', message: error instanceof Error ? error.message : 'Unknown error' });
  }
};

