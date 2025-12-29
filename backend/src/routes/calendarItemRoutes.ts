import { Router } from 'express';
import {
  getAllItems,
  getItemById,
  createItem,
  updateItem,
  deleteItem
} from '../controllers/calendarItemController';

const router = Router();

// CRUD routes for calendar items (events and notes)
router.get('/', getAllItems);           // Get all items
router.get('/:id', getItemById);        // Get item by ID
router.post('/', createItem);           // Create new item
router.put('/:id', updateItem);         // Update existing item
router.delete('/:id', deleteItem);      // Delete item

export default router;

