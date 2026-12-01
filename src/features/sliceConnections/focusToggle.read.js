// SLICE CONNECTIONS - Focus Toggle (SV): the "◎ Focus" chip in the bottom bar. Hover fading is off until it is turned on.
// on: whether Focus is on (kept per device). -> { on, pressed, label, title }
export function focusToggle(on) {
  return {
    on: !!on,
    pressed: !!on,
    label: '◎ Focus',
    title: 'Focus: hover a slice to fade what it isn\'t connected to'
  };
}
