import { pgEnum, pgTable, text, timestamp, uuid, varchar, date, time, integer, numeric, index, uniqueIndex } from 'drizzle-orm/pg-core'

export const participationStatusEnum = pgEnum('participation_status', ['going', 'maybe', 'not_going'])

export const events = pgTable('events', {
  id: uuid('id').primaryKey(),
  slug: varchar('slug', { length: 120 }).notNull(),
  title: varchar('title', { length: 120 }).notNull(),
  description: text('description'),
  eventDate: date('event_date').notNull(),
  eventTime: time('event_time').notNull(),
  location: varchar('location', { length: 255 }).notNull(),
  participantLimit: integer('participant_limit'),
  pricePerPerson: numeric('price_per_person', { precision: 10, scale: 2 }),
  pixKey: varchar('pix_key', { length: 255 }),
  bannerUrl: text('banner_url'),
  createdAt: timestamp('created_at', { withTimezone: true }).defaultNow().notNull(),
  updatedAt: timestamp('updated_at', { withTimezone: true }).defaultNow().notNull()
}, (table) => ({
  slugUnique: uniqueIndex('events_slug_unique').on(table.slug)
}))

export const participations = pgTable('participations', {
  id: uuid('id').primaryKey(),
  eventId: uuid('event_id').notNull().references(() => events.id, { onDelete: 'cascade' }),
  participantName: varchar('participant_name', { length: 120 }).notNull(),
  participantPhone: varchar('participant_phone', { length: 30 }),
  status: participationStatusEnum('status').notNull(),
  companionsCount: integer('companions_count').default(0).notNull(),
  itemToBring: varchar('item_to_bring', { length: 120 }),
  notes: text('notes'),
  editToken: varchar('edit_token', { length: 128 }).notNull(),
  createdAt: timestamp('created_at', { withTimezone: true }).defaultNow().notNull(),
  updatedAt: timestamp('updated_at', { withTimezone: true }).defaultNow().notNull()
}, (table) => ({
  eventStatusIdx: index('participations_event_status_idx').on(table.eventId, table.status),
  editTokenUnique: uniqueIndex('participations_edit_token_unique').on(table.editToken)
}))
