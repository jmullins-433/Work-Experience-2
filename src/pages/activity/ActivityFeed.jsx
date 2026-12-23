import React, { useEffect, useState, useMemo } from 'react'
import EventRow from './EventRow'
import EmptyState from '../../components/EmptyState'

const SEARCH_DELAY_MS = 250

export default function ActivityFeed({ events, compact, total }) {
  const [query, setQuery] = useState('')
  const [appliedQuery, setAppliedQuery] = useState('')

  useEffect(() => {
    const timer = setTimeout(
      () => setAppliedQuery(query),
      SEARCH_DELAY_MS
    )

    return () => clearTimeout(timer)
  }, [query])

const needle = appliedQuery.trim().toLowerCase()

const filteredEvents = useMemo(() => {
  return events.filter((event) => {
    if (!needle) return true

    return (
      event.message.toLowerCase().includes(needle) ||
      event.actor.toLowerCase().includes(needle) ||
      event.target.toLowerCase().includes(needle)
    )
  })
}, [events, needle])

  return (
    <>
      <div className="filters">
        <input
          type="search"
          className="input input--search"
          placeholder="Search by person, customer or message"
          value={query}
          onChange={(e) => setQuery(e.target.value)}
          aria-label="Search activity"
        />
      </div>

      {filteredEvents.length === 0 ? (
        <EmptyState
          title="No matching events"
          body={`Nothing in the last ${total} events matches your filters.`}
        />
      ) : (
        <div className={`feed ${compact ? 'feed--compact' : ''}`}>
          <div className="feed__summary">
            Showing {filteredEvents.length} of {total}
          </div>

          <ul className="feed__list">
            {filteredEvents.map((event) => (
              <EventRow
                key={event.id}
                event={event}
                compact={compact}
              />
            ))}
          </ul>
        </div>
      )}
    </>
  )
}
