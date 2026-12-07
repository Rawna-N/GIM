import { useMemo } from 'react';
import { useApp } from '../../context/AppContext.jsx';
import { DEMO_ORGANIZER_ID } from '../../data/sports.js';

// Events and booking requests that belong to the demo organizer.
export default function useOrganizerData() {
  const { data } = useApp();
  return useMemo(() => {
    const events = data.events.filter((e) => e.organizerId === DEMO_ORGANIZER_ID && e.status !== 'deleted');
    const ids = new Set(events.map((e) => e.id));
    const requests = data.bookings.filter((b) => ids.has(b.eventId));
    return { events, requests };
  }, [data.events, data.bookings]);
}
