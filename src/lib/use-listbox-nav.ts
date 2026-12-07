import { useEffect, useId, useRef, useState } from 'react';

// Keyboard behaviour shared by the searchable country / province pickers.
// Focus stays in the search box while the list is open; the highlighted option is announced through
// aria-activedescendant. Arrow Up/Down, Page Up/Down, Home/End move it, Enter chooses it, Escape closes and returns focus to
// the button, Tab closes and moves on without changing the value.
export function useListboxNav({ panelOpen, close, count, selectedIndex, search, onChoose, btnRef, inputRef, listRef }: {
  panelOpen: boolean;            // the list is actually on screen
  close: () => void;
  count: number;                 // options currently shown (after filtering)
  selectedIndex: number;         // index of the current value in the shown options, -1 if none
  search: string;
  onChoose: (index: number) => void;
  btnRef: React.RefObject<HTMLButtonElement | null>;
  inputRef: React.RefObject<HTMLInputElement | null>;
  listRef: React.RefObject<HTMLUListElement | null>;
}) {
  const [active, setActive] = useState(0);
  const justOpened = useRef(false);
  const listId = useId();
  const optionId = (i: number) => `${listId}-opt-${i}`;

  // Opening puts the cursor in the search box and the highlight on the current value; typing restarts at the top.
  useEffect(() => { if (panelOpen) { justOpened.current = true; inputRef.current?.focus(); } }, [panelOpen]);
  useEffect(() => { if (panelOpen) setActive(search ? 0 : Math.max(0, selectedIndex)); }, [panelOpen, search]);

  // Keep the highlighted option visible. Scrolls the list only, never the page.
  useEffect(() => {
    const list = listRef.current;
    const el = list?.children[active] as HTMLElement | undefined;
    if (!panelOpen || !list || !el) return;
    if (justOpened.current) {
      justOpened.current = false;
      list.scrollTop = el.offsetTop - (list.clientHeight - el.offsetHeight) / 2;
    } else if (el.offsetTop < list.scrollTop) {
      list.scrollTop = el.offsetTop;
    } else if (el.offsetTop + el.offsetHeight > list.scrollTop + list.clientHeight) {
      list.scrollTop = el.offsetTop + el.offsetHeight - list.clientHeight;
    }
  }, [panelOpen, active, count]);

  const choose = (i: number) => { onChoose(i); close(); btnRef.current?.focus(); };

  const onInputKeyDown = (e: React.KeyboardEvent) => {
    const last = count - 1;
    const move = (i: number) => { e.preventDefault(); setActive(Math.min(Math.max(last, 0), Math.max(0, i))); };
    switch (e.key) {
      case 'ArrowDown': return move(active + 1);
      case 'ArrowUp': return move(active - 1);
      case 'PageDown': return move(active + 8);
      case 'PageUp': return move(active - 8);
      case 'Home': return move(0);
      case 'End': return move(last);
      case 'Enter': e.preventDefault(); if (count > 0) choose(Math.min(active, last)); return;
      case 'Escape': e.preventDefault(); e.stopPropagation(); close(); btnRef.current?.focus(); return;
      // Focus goes back to the button first, so the browser's own Tab step continues from there.
      case 'Tab': close(); btnRef.current?.focus(); return;
    }
  };

  // Closed: Arrow Up/Down on the button opens the list (Enter and Space already click it).
  const onButtonKeyDown = (e: React.KeyboardEvent, open: () => void) => {
    if (e.key === 'ArrowDown' || e.key === 'ArrowUp') { e.preventDefault(); open(); }
  };

  return { active, listId, optionId, choose, onInputKeyDown, onButtonKeyDown };
}

// Look of the highlighted option (the selected one is navy with white text).
export const ACTIVE_OPTION = 'ring-2 ring-inset ring-brand-orange bg-orange-50';
export const ACTIVE_UNLESS_SELECTED = (isActive: boolean, isSelected: boolean) => (isActive ? (isSelected ? 'ring-2 ring-inset ring-brand-orange' : ACTIVE_OPTION) : '');
