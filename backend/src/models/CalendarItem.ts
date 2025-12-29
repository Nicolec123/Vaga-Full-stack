import mongoose, { Schema, Document } from 'mongoose';
import { ThemeColor, EventPriority } from '../types/Event';
import { BaseItemSchemaFields } from './BaseItem';

export interface ICalendarItem extends Document {
  title: string;
  description?: string; // Optional field
  theme_color: ThemeColor;
  priority: EventPriority;
  type: 'event' | 'note';
  date: string; // YYYY-MM-DD format
  hour?: string; // Optional - required only for events
  created_at: Date;
  updated_at: Date;
}

/**
 * Unified CalendarItem schema for both events and notes
 * Uses BaseItemSchemaFields for common fields and adds type-specific fields
 */
const CalendarItemSchema: Schema = new Schema({
  ...BaseItemSchemaFields,
  type: {
    type: String,
    required: [true, 'Type is required'],
    enum: {
      values: ['event', 'note'],
      message: 'Type must be either "event" or "note"'
    },
    default: 'event'
  },
  hour: {
    type: String,
    // Required only for events, optional for notes
    required: function(this: ICalendarItem) {
      return this.type === 'event';
    },
    match: [/^([0-1]?[0-9]|2[0-3]):[0-5][0-9]$/, 'Hour must be in HH:MM format (24-hour)']
  }
});

// Update updated_at timestamp before saving
CalendarItemSchema.pre('save', function(next) {
  this.updated_at = new Date();
  next();
});

export default mongoose.model<ICalendarItem>('CalendarItem', CalendarItemSchema);

