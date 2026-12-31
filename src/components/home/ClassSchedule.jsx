import { ArrowUpRight, BookOpen, CalendarDays, Clock3, MapPin } from 'lucide-react'
import { schedules, years } from './content'

function ClassCard({ item, index }) {
  const { year, type, status, venues, day, time } = item
  return (
    <article style={{ '--delay': index * 45 + 'ms' }}>
      <div className="cb-card-top">
        <BookOpen size={22} />
        <span>{status}</span>
      </div>
      <h3>{year} <span>{type}</span></h3>
      <ul>
        <li><MapPin /><span>{venues.map(venue => <span key={venue}>{venue}</span>)}</span></li>
        <li><CalendarDays />Every {day}</li>
        <li><Clock3 />{time}</li>
      </ul>
      <a href="#contact" className="cb-btn" aria-label={'Join Class — ' + year + ' ' + type + ', ' + venues.join(', ')}>
        Join Class <ArrowUpRight size={17} />
      </a>
    </article>
  )
}

export default function ClassSchedule({ filter, setFilter }) {
  const { year, type } = filter
  const batch = schedules.filter(item => !year || year === item.year)
  const types = [...new Set(batch.map(item => item.type))]
  const classes = batch.filter(item => !type || type === item.type)

  return (
    <section className="cb-section cb-classes" id="classes" aria-labelledby="classes-title">
      <div className="cb-wrap">
        <div data-reveal="">
          <p className="cb-label">Find Your Class</p>
          <h2 id="classes-title">Choose Your Chemistry Class</h2>
        </div>
        <div className="cb-filters">
          <div role="group" aria-label="Filter classes by year">
            {['', ...years].map(value => (
              <button key={value} aria-pressed={value === year} onClick={() => setFilter({ year: value, type: '' })}>
                {value || 'All Classes'}
              </button>
            ))}
          </div>
          {types.length > 1 && (
            <select aria-label="Class type" value={type} onChange={event => setFilter({ year, type: event.target.value })}>
              <option value="">All types</option>
              {types.map(value => <option key={value}>{value}</option>)}
            </select>
          )}
        </div>
        <p role="status" className="sr-only">{classes.length} {classes.length === 1 ? 'class' : 'classes'} shown</p>
        <div className="cb-cards" data-reveal="">
          {classes.map((item, index) => (
            <ClassCard key={`${year}-${type}-${item.year}-${item.venues.join('|')}-${item.type}-${item.day}-${item.time}-${index}`} item={item} index={index} />
          ))}
        </div>
      </div>
    </section>
  )
}
