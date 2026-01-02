import { Schema } from 'mongoose';
import { ThemeColor, EventPriority } from '../types/Event';

/**
 * Base schema fields shared between Event and Note
 * Follows DRY principle to avoid code duplication
 */
export const BaseItemSchemaFields = {
  title: {
    type: String,
    required: [true, 'Título é obrigatório'], 
    trim: true,
    minlength: [1, 'Título deve ter pelo menos 1 caractere'],
    maxlength: [100, 'Título não pode exceder 100 caracteres']
  },
  description: {
    type: String,
    required: false,
    trim: true,
    maxlength: [250, 'Descrição não pode exceder 250 caracteres']
  },
  theme_color: {
    type: String,
    required: [true, 'Cor do tema é obrigatória'],
    enum: {
      values: ['primary', 'light', 'warning', 'danger', 'success', 'info', 'purple', 'indigo', 'teal', 'pink', 'orange', 'lime', 'sky', 'fuchsia', 'emerald'],
      message: 'Cor do tema deve ser uma das opções válidas'
    }
  },
  priority: {
    type: String,
    required: [true, 'Prioridade é obrigatória'],
    enum: {
      values: ['normal', 'importante', 'urgente', 'lembrete', 'reuniao', 'pessoal'],
      message: 'Prioridade deve ser uma das opções: normal, importante, urgente, lembrete, reuniao, pessoal'
    },
    default: 'normal'
  },
  date: {
    type: String,
    required: [true, 'Data é obrigatória'],
    match: [/^\d{4}-\d{2}-\d{2}$/, 'Data deve estar no formato YYYY-MM-DD']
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

