import {
  pgTable,
  uuid,
  text,
  jsonb,
  integer,
  boolean,
  decimal,
  timestamp,
} from 'drizzle-orm/pg-core';
import type { BrandPalette, BrandPersonality, ColorStop } from '@/types/gradient';

export const palettes = pgTable('palettes', {
  id: uuid('id').primaryKey().defaultRandom(),
  userId: text('user_id').notNull(), // Clerk user ID
  name: text('name').notNull(),
  colors: jsonb('colors').notNull().$type<BrandPalette>(),
  personality: jsonb('personality').$type<BrandPersonality>(),
  createdAt: timestamp('created_at').defaultNow(),
  updatedAt: timestamp('updated_at').defaultNow(),
});

export const gradients = pgTable('gradients', {
  id: uuid('id').primaryKey().defaultRandom(),
  paletteId: uuid('palette_id').references(() => palettes.id, { onDelete: 'cascade' }),
  name: text('name').notNull(),
  context: text('context').notNull(), // hero | card | button | accent | loading
  personality: text('personality').notNull(), // subtle | energetic | elegant | techy
  mode: text('mode').notNull(), // light | dark
  stops: jsonb('stops').notNull().$type<ColorStop[]>(),
  angle: integer('angle').notNull(),
  css: text('css').notNull(),
  tailwind: text('tailwind').notNull(),
  contrastWhite: decimal('contrast_white', { precision: 5, scale: 2 }),
  contrastBlack: decimal('contrast_black', { precision: 5, scale: 2 }),
  wcagLevel: text('wcag_level'), // AAA | AA | A | Fail
  recommendedTextColor: text('recommended_text_color'),
  aiGenerated: boolean('ai_generated').default(true),
  userEdited: boolean('user_edited').default(false),
  createdAt: timestamp('created_at').defaultNow(),
});

export type PaletteInsert = typeof palettes.$inferInsert;
export type PaletteSelect = typeof palettes.$inferSelect;
export type GradientInsert = typeof gradients.$inferInsert;
export type GradientSelect = typeof gradients.$inferSelect;
