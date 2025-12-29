import { Schema } from 'mongoose';
import { ThemeColor, EventPriority } from '../types/Event';

/**
 * Base schema fields shared between Event and Note
 * Follows DRY principle to avoid code duplication
 */
export const BaseItemSchemaFields = {
  title: {
    type: String,
    required: [true, 'Title is required'],
    trim: true,
    minlength: [1, 'Title must be at least 1 character long'],
    maxlength: [100, 'Title must not exceed 100 characters']
  },
  description: {
    type: String,
    required: false,
    trim: true,
    maxlength: [250, 'Description must not exceed 250 characters']
  },
  theme_color: {
    type: String,
    required: [true, 'Theme color is required'],
    enum: {
      values: ['primary', 'light', 'warning', 'danger', 'success', 'info', 'purple', 'indigo', 'teal', 'pink', 'orange', 'lime', 'sky', 'fuchsia', 'emerald'],
      message: 'Theme color must be one of the valid color options'
    }
  },
  priority: {
    type: String,
    required: [true, 'Priority is required'],
    enum: {
      values: ['normal', 'importante', 'urgente', 'lembrete', 'reuniao', 'pessoal'],
      message: 'Priority must be one of: normal, importante, urgente, lembrete, reuniao, pessoal'
    },
    default: 'normal'
  },
  date: {
    type: String,
    required: [true, 'Date is required'],
    match: [/^\d{4}-\d{2}-\d{2}$/, 'Date must be in YYYY-MM-DD format']
  },
  created_at: {
    type: Date,
    default: Date.now
  },
  updated_at: {
    type: Date,
    default: Date.now
  }
};

