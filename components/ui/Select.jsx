// components/ui/Select.jsx
// The project's one dropdown. Same interface as a native <select> (value,
// onChange(event) with event.target.value, <option> children or an `options`
// array), but with a themed popup. Keyboard: arrows, Home/End, Enter/Space,
// Escape, Tab and type-ahead. The popup is portalled with fixed positioning so
// tables and dialogs can't clip it.
import { Children, Fragment, isValidElement, useCallback, useEffect, useId, useLayoutEffect, useMemo, useRef, useState } from 'react';
import { createPortal } from 'react-dom';
import { Check, ChevronDown, Search } from 'lucide-react';

function parseOptions(children, out = []) {
  Children.forEach(children, (child) => {
    if (!isValidElement(child)) return;
    if (child.type === Fragment) {
      parseOptions(child.props.children, out);
      return;
    }
    if (child.type !== 'option') return;
    const label = Children.toArray(child.props.children).join('');
    out.push({ value: String(child.props.value ?? label), label, disabled: Boolean(child.props.disabled) });
  });
  return out;
}

const GAP = 6;
const EDGE = 8;
const MAX_HEIGHT = 384;

function placePanel(trigger) {
  const rect = trigger.getBoundingClientRect();
  const vw = document.documentElement.clientWidth;
  const vh = window.innerHeight;
  const width = Math.min(Math.max(rect.width, 192), vw - EDGE * 2);
  const left = Math.max(EDGE, Math.min(rect.left, vw - width - EDGE));
  const below = vh - rect.bottom - GAP - EDGE;
  const above = rect.top - GAP - EDGE;
  const openUp = below < 240 && above > below;
  return {
    left,
    width,
    maxHeight: Math.max(140, Math.min(MAX_HEIGHT, openUp ? above : below)),
    ...(openUp ? { bottom: vh - rect.top + GAP } : { top: rect.bottom + GAP }),
  };
}

export default function Select({
  value,
  onChange,
  options,
  children,
  placeholder,
  searchable = false,
  disabled = false,
  className = '',
  id,
  ...rest
}) {
  const autoId = useId();
  const triggerId = id || `${autoId}-trigger`;
  const listId = `${autoId}-list`;
  const triggerRef = useRef(null);
  const panelRef = useRef(null);
  const searchRef = useRef(null);
  const typed = useRef({ text: '', timer: null });

  const [open, setOpen] = useState(false);
  const [position, setPosition] = useState(null);
  const [activeIndex, setActiveIndex] = useState(-1);
  const [query, setQuery] = useState('');

  const items = useMemo(
    () =>
      options
        ? options.map((o) => ({ value: String(o.value), label: String(o.label), disabled: Boolean(o.disabled) }))
        : parseOptions(children),
    [options, children]
  );

  const current = String(value ?? '');
  // Like a native select, show the first option when nothing matches (unless a placeholder is given).
  const selected = items.find((o) => o.value === current) || (placeholder ? null : items[0]);
  const visible = query.trim() ? items.filter((o) => o.label.toLowerCase().includes(query.trim().toLowerCase())) : items;

  const close = useCallback((refocus = false) => {
    setOpen(false);
    setQuery('');
    if (refocus) triggerRef.current?.focus();
  }, []);

  const openList = () => {
    if (disabled) return;
    const index = items.findIndex((o) => o.value === current && !o.disabled);
    setActiveIndex(index >= 0 ? index : items.findIndex((o) => !o.disabled));
    setPosition(placePanel(triggerRef.current));
    setOpen(true);
  };

  const choose = (option) => {
    if (!option || option.disabled) return;
    close(true);
    if (option.value !== current) onChange?.({ target: { value: option.value } });
  };

  useEffect(() => {
    if (!open) return undefined;
    const reposition = (e) => {
      // resize events target `window`, which is not a Node
      if (e?.target instanceof Node && panelRef.current?.contains(e.target)) return;
      if (triggerRef.current) setPosition(placePanel(triggerRef.current));
    };
    const onPointerDown = (e) => {
      if (!triggerRef.current?.contains(e.target) && !panelRef.current?.contains(e.target)) close();
    };
    window.addEventListener('scroll', reposition, true);
    window.addEventListener('resize', reposition);
    document.addEventListener('pointerdown', onPointerDown);
    return () => {
      window.removeEventListener('scroll', reposition, true);
      window.removeEventListener('resize', reposition);
      document.removeEventListener('pointerdown', onPointerDown);
    };
  }, [open, close]);

  useLayoutEffect(() => {
    if (open && searchable) searchRef.current?.focus({ preventScroll: true });
  }, [open, searchable]);

  useEffect(() => {
    if (open) document.getElementById(`${listId}-${activeIndex}`)?.scrollIntoView({ block: 'nearest' });
  }, [open, activeIndex, listId]);

  const move = (from, step) => {
    for (let i = from + step; i >= 0 && i < visible.length; i += step) {
      if (!visible[i].disabled) return setActiveIndex(i);
    }
    return undefined;
  };

  const typeAhead = (char) => {
    clearTimeout(typed.current.timer);
    typed.current.text += char.toLowerCase();
    typed.current.timer = setTimeout(() => {
      typed.current.text = '';
    }, 600);
    const index = visible.findIndex((o) => !o.disabled && o.label.toLowerCase().startsWith(typed.current.text));
    if (index >= 0) setActiveIndex(index);
  };

  const onKeyDown = (e) => {
    if (!open) {
      if (['ArrowDown', 'ArrowUp', 'Enter', ' '].includes(e.key)) {
        e.preventDefault();
        openList();
      }
      return;
    }
    const isTyping = searchable && e.target === searchRef.current;
    if (e.key === 'Escape') {
      // Close only the dropdown, not a dialog it sits inside.
      e.preventDefault();
      e.stopPropagation();
      close(true);
    } else if (e.key === 'ArrowDown') {
      e.preventDefault();
      move(activeIndex, 1);
    } else if (e.key === 'ArrowUp') {
      e.preventDefault();
      move(activeIndex, -1);
    } else if (e.key === 'Home' && !isTyping) {
      e.preventDefault();
      move(-1, 1);
    } else if (e.key === 'End' && !isTyping) {
      e.preventDefault();
      move(visible.length, -1);
    } else if (e.key === 'Enter' || (e.key === ' ' && !isTyping)) {
      e.preventDefault();
      choose(visible[activeIndex]);
    } else if (e.key === 'Tab') {
      close(isTyping);
    } else if (!isTyping && e.key.length === 1 && !e.ctrlKey && !e.metaKey) {
      typeAhead(e.key);
    }
  };

  const activeId = open && visible[activeIndex] ? `${listId}-${activeIndex}` : undefined;

  return (
    <>
      <button
        {...rest}
        ref={triggerRef}
        id={triggerId}
        type="button"
        role="combobox"
        aria-haspopup="listbox"
        aria-expanded={open}
        aria-controls={open ? listId : undefined}
        aria-activedescendant={searchable ? undefined : activeId}
        disabled={disabled}
        onClick={() => (open ? close() : openList())}
        onKeyDown={onKeyDown}
        className={`field flex cursor-pointer items-center justify-between gap-2 text-left ${open ? '!border-ink' : ''} ${className}`}
      >
        {/* All labels share one grid cell so auto-width triggers don't jump between values. */}
        <span className="grid min-w-0 flex-1 grid-cols-[minmax(0,1fr)]">
          <span className={`col-start-1 row-start-1 truncate ${selected ? '' : 'text-ink/45'}`}>{selected ? selected.label : placeholder}</span>
          {items.length <= 40 &&
            items.map((o) => (
              <span key={o.value} aria-hidden="true" className="invisible col-start-1 row-start-1 h-0 truncate">
                {o.label}
              </span>
            ))}
        </span>
        <ChevronDown size={16} aria-hidden="true" className={`shrink-0 text-ink/55 transition-transform duration-200 ${open ? 'rotate-180' : ''}`} />
      </button>

      {open && position
        ? createPortal(
            <div ref={panelRef} className="menu-panel fixed z-[130] flex animate-fade-in flex-col" style={position} data-lenis-prevent="true">
              {searchable && (
                <div className="relative mb-1 shrink-0">
                  <Search size={15} aria-hidden="true" className="pointer-events-none absolute left-3 top-1/2 -translate-y-1/2 text-ink/40" />
                  <input
                    ref={searchRef}
                    type="text"
                    value={query}
                    onChange={(e) => {
                      setQuery(e.target.value);
                      setActiveIndex(0);
                    }}
                    onKeyDown={onKeyDown}
                    placeholder="Type to search…"
                    aria-label="Filter options"
                    aria-controls={listId}
                    aria-activedescendant={activeId}
                    autoComplete="off"
                    className="h-10 w-full rounded-lg bg-mist pl-9 pr-3 text-sm text-ink placeholder:text-ink/40"
                  />
                </div>
              )}
              <ul id={listId} role="listbox" aria-labelledby={triggerId} className="min-h-0 flex-1 overflow-y-auto overscroll-contain">
                {visible.length === 0 ? (
                  <li className="px-3 py-3 text-center text-sm text-ink/50">No matches found</li>
                ) : (
                  visible.map((o, i) => {
                    const isSelected = selected?.value === o.value && current === o.value;
                    return (
                      <li
                        key={o.value}
                        id={`${listId}-${i}`}
                        role="option"
                        aria-selected={isSelected}
                        aria-disabled={o.disabled || undefined}
                        data-active={i === activeIndex || undefined}
                        className="menu-item"
                        onMouseDown={(e) => e.preventDefault()}
                        onMouseMove={() => !o.disabled && i !== activeIndex && setActiveIndex(i)}
                        onClick={(e) => {
                          e.stopPropagation();
                          choose(o);
                        }}
                      >
                        <span className="min-w-0 flex-1 break-words">{o.label}</span>
                        {isSelected ? <Check size={15} aria-hidden="true" className="shrink-0 text-signal" /> : null}
                      </li>
                    );
                  })
                )}
              </ul>
            </div>,
            document.body
          )
        : null}
    </>
  );
}
