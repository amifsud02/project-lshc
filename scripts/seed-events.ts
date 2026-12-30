/**
 * Adds the 2027 calendar of events. Safe to run again: it never edits an event that exists.
 *   pnpm seed-events
 *   ADD_TO_SITE=1 pnpm seed-events     also adds the Events block to the home page and Events to the menu
 */
import { getPayload } from 'payload'
import config from '@payload-config'
import { seedEvents, showEventsOnSite } from '../lib/seed/events'

const payload = await getPayload({ config })
for (const line of await seedEvents(payload)) console.log(line)
if (process.env.ADD_TO_SITE === '1') for (const line of await showEventsOnSite(payload)) console.log(line)
process.exit(0)
