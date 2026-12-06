import { useId, useLayoutEffect, useRef, useState } from 'react';

export function CompanionEventRow({ at, time, message }: { at: string | null; time: string; message: string }) {
  const line = useRef<HTMLSpanElement>(null);
  const [clipped, setClipped] = useState(false);
  const [expanded, setExpanded] = useState(false);
  const description = useId();
  useLayoutEffect(() => {
    const element = line.current;
    if (!element) return;
    const measure = () => {
      const overflows = element.scrollWidth > element.clientWidth;
      setClipped(overflows);
      if (!overflows) setExpanded(false);
    };
    measure();
    const observer = typeof ResizeObserver === 'undefined' ? null : new ResizeObserver(measure);
    observer?.observe(element);
    document.fonts?.addEventListener('loadingdone', measure);
    return () => { observer?.disconnect(); document.fonts?.removeEventListener('loadingdone', measure); };
  }, [message]);
  return <li className="companion-event-row">
    {at ? <time dateTime={at}>{time}</time> : <span/>}{' '}
    <span ref={line} className="companion-event-message" data-clipped={clipped}
      role={clipped ? 'button' : undefined} tabIndex={clipped ? 0 : undefined}
      aria-expanded={clipped ? expanded : undefined} aria-controls={expanded ? description : undefined}
      onClick={() => { if (clipped) setExpanded(true); }}
      onFocus={() => { if (clipped) setExpanded(true); }} onBlur={() => setExpanded(false)}
      onKeyDown={event => {
        if (event.key === 'Escape') setExpanded(false);
        if (clipped && (event.key === 'Enter' || event.key === ' ')) {
          event.preventDefault(); setExpanded(true);
        }
      }}>{message}</span>
    {clipped && expanded && <span id={description} className="companion-event-full">{message}</span>}
  </li>;
}
