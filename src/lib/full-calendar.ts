import { Calendar } from 'fullcalendar';
import dayGrid from 'fullcalendar/daygrid';
import de from 'fullcalendar/locales/de';
import monarch from 'fullcalendar/themes/monarch';
import 'fullcalendar/skeleton.css';
import 'fullcalendar/themes/monarch/theme.css';
import 'fullcalendar/themes/monarch/palettes/green.css';
import { calendarTimeZone, calendarWindow, inWindow } from './calendar';

export function mountCalendar(section: HTMLElement) {
  const range = calendarWindow();
  const list = section.querySelector<HTMLDetailsElement>('[data-calendar-list]')!;
  const dialog = section.querySelector('dialog')!;
  const entries = Array.from(list.querySelectorAll('li'), (item) => ({
    item, start: item.querySelector('time')!.dateTime, title: item.querySelector('strong')!.textContent,
  })).filter(({ start }) => inWindow(start, range));

  function copyEntry(item: HTMLLIElement) {
    const copy = document.createElement('li');
    copy.append(...Array.from(item.childNodes, (node) => node.cloneNode(true)));
    return copy;
  }

  const calendar = new Calendar(section.querySelector<HTMLElement>('[data-month-view]')!, {
    plugins: [monarch, dayGrid],
    initialView: 'dayGridMonth',
    locale: de,
    timeZone: calendarTimeZone,
    initialDate: range.start,
    validRange: range,
    headerToolbar: { start: 'title', end: 'prev today next' },
    showNonCurrentDates: false,
    fixedWeekCount: false,
    height: 'auto',
    events: entries.map(({ start, title }, index) => ({ id: String(index), start, title })),
    eventClick({ event }) {
      dialog.querySelector('ul')!.replaceChildren(copyEntry(entries[Number(event.id)].item));
      dialog.showModal();
    },
  });
  calendar.render();
  list.hidden = true;
  section.querySelector('[data-upcoming]')!.replaceChildren(...entries.slice(0, 3).map(({ item }) => copyEntry(item)));
  section.querySelector<HTMLElement>('[data-empty]')!.hidden = entries.length > 0;
}
