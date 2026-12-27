export interface KeyDefinition {
  id: string;
  label: string;
  mta: string;
  ahk: string;
  code: string; // DOM KeyboardEvent.code
  width?: number; // Relative key width in keyboard visual map (1 = standard key)
}

export const KEY_DEFINITIONS: KeyDefinition[] = [
  // Function keys
  { id: 'f1', label: 'F1', mta: 'f1', ahk: 'F1', code: 'F1' },
  { id: 'f2', label: 'F2', mta: 'f2', ahk: 'F2', code: 'F2' },
  { id: 'f3', label: 'F3', mta: 'f3', ahk: 'F3', code: 'F3' },
  { id: 'f4', label: 'F4', mta: 'f4', ahk: 'F4', code: 'F4' },
  { id: 'f5', label: 'F5', mta: 'f5', ahk: 'F5', code: 'F5' },
  { id: 'f6', label: 'F6', mta: 'f6', ahk: 'F6', code: 'F6' },
  { id: 'f7', label: 'F7', mta: 'f7', ahk: 'F7', code: 'F7' },
  { id: 'f8', label: 'F8', mta: 'f8', ahk: 'F8', code: 'F8' },
  { id: 'f9', label: 'F9', mta: 'f9', ahk: 'F9', code: 'F9' },
  { id: 'f10', label: 'F10', mta: 'f10', ahk: 'F10', code: 'F10' },
  { id: 'f11', label: 'F11', mta: 'f11', ahk: 'F11', code: 'F11' },
  { id: 'f12', label: 'F12', mta: 'f12', ahk: 'F12', code: 'F12' },

  // Number row
  { id: '1', label: '1', mta: '1', ahk: '1', code: 'Digit1' },
  { id: '2', label: '2', mta: '2', ahk: '2', code: 'Digit2' },
  { id: '3', label: '3', mta: '3', ahk: '3', code: 'Digit3' },
  { id: '4', label: '4', mta: '4', ahk: '4', code: 'Digit4' },
  { id: '5', label: '5', mta: '5', ahk: '5', code: 'Digit5' },
  { id: '6', label: '6', mta: '6', ahk: '6', code: 'Digit6' },
  { id: '7', label: '7', mta: '7', ahk: '7', code: 'Digit7' },
  { id: '8', label: '8', mta: '8', ahk: '8', code: 'Digit8' },
  { id: '9', label: '9', mta: '9', ahk: '9', code: 'Digit9' },
  { id: '0', label: '0', mta: '0', ahk: '0', code: 'Digit0' },
  { id: '-', label: '-', mta: '-', ahk: '-', code: 'Minus' },
  { id: '=', label: '=', mta: '=', ahk: '=', code: 'Equal' },

  // Letter rows
  { id: 'q', label: 'Q', mta: 'q', ahk: 'q', code: 'KeyQ' },
  { id: 'w', label: 'W', mta: 'w', ahk: 'w', code: 'KeyW' },
  { id: 'e', label: 'E', mta: 'e', ahk: 'e', code: 'KeyE' },
  { id: 'r', label: 'R', mta: 'r', ahk: 'r', code: 'KeyR' },
  { id: 't', label: 'T', mta: 't', ahk: 't', code: 'KeyT' },
  { id: 'y', label: 'Y', mta: 'y', ahk: 'y', code: 'KeyY' },
  { id: 'u', label: 'U', mta: 'u', ahk: 'u', code: 'KeyU' },
  { id: 'i', label: 'I', mta: 'i', ahk: 'i', code: 'KeyI' },
  { id: 'o', label: 'O', mta: 'o', ahk: 'o', code: 'KeyO' },
  { id: 'p', label: 'P', mta: 'p', ahk: 'p', code: 'KeyP' },

  { id: 'a', label: 'A', mta: 'a', ahk: 'a', code: 'KeyA' },
  { id: 's', label: 'S', mta: 's', ahk: 's', code: 'KeyS' },
  { id: 'd', label: 'D', mta: 'd', ahk: 'd', code: 'KeyD' },
  { id: 'f', label: 'F', mta: 'f', ahk: 'f', code: 'KeyF' },
  { id: 'g', label: 'G', mta: 'g', ahk: 'g', code: 'KeyG' },
  { id: 'h', label: 'H', mta: 'h', ahk: 'h', code: 'KeyH' },
  { id: 'j', label: 'J', mta: 'j', ahk: 'j', code: 'KeyJ' },
  { id: 'k', label: 'K', mta: 'k', ahk: 'k', code: 'KeyK' },
  { id: 'l', label: 'L', mta: 'l', ahk: 'l', code: 'KeyL' },

  { id: 'z', label: 'Z', mta: 'z', ahk: 'z', code: 'KeyZ' },
  { id: 'x', label: 'X', mta: 'x', ahk: 'x', code: 'KeyX' },
  { id: 'c', label: 'C', mta: 'c', ahk: 'c', code: 'KeyC' },
  { id: 'v', label: 'V', mta: 'v', ahk: 'v', code: 'KeyV' },
  { id: 'b', label: 'B', mta: 'b', ahk: 'b', code: 'KeyB' },
  { id: 'n', label: 'N', mta: 'n', ahk: 'n', code: 'KeyN' },
  { id: 'm', label: 'M', mta: 'm', ahk: 'm', code: 'KeyM' },
  { id: ',', label: ',', mta: ',', ahk: ',', code: 'Comma' },
  { id: '.', label: '.', mta: '.', ahk: '.', code: 'Period' },
  { id: ';', label: ';', mta: ';', ahk: ';', code: 'Semicolon' },

  // Modifiers & specials
  { id: 'tab', label: 'Tab', mta: 'tab', ahk: 'Tab', code: 'Tab', width: 1.45 },
  { id: 'capslock', label: 'Caps', mta: 'capslock', ahk: 'CapsLock', code: 'CapsLock', width: 1.75 },
  { id: 'lshift', label: 'Shift E', mta: 'lshift', ahk: 'LShift', code: 'ShiftLeft', width: 2.15 },
  { id: 'rshift', label: 'Shift D', mta: 'rshift', ahk: 'RShift', code: 'ShiftRight', width: 2.15 },
  { id: 'lctrl', label: 'Ctrl E', mta: 'lctrl', ahk: 'LCtrl', code: 'ControlLeft', width: 1.35 },
  { id: 'lalt', label: 'Alt E', mta: 'lalt', ahk: 'LAlt', code: 'AltLeft', width: 1.35 },
  { id: 'space', label: 'Espaço', mta: 'space', ahk: 'Space', code: 'Space', width: 5.8 },
  { id: 'ralt', label: 'Alt D', mta: 'ralt', ahk: 'RAlt', code: 'AltRight', width: 1.35 },
  { id: 'rctrl', label: 'Ctrl D', mta: 'rctrl', ahk: 'RCtrl', code: 'ControlRight', width: 1.35 },
  { id: 'enter', label: 'Enter', mta: 'enter', ahk: 'Enter', code: 'Enter', width: 1.8 },
  { id: 'backspace', label: 'Bksp', mta: 'backspace', ahk: 'Backspace', code: 'Backspace', width: 1.8 },

  // Navigation keys
  { id: 'insert', label: 'Ins', mta: 'insert', ahk: 'Insert', code: 'Insert' },
  { id: 'home', label: 'Home', mta: 'home', ahk: 'Home', code: 'Home' },
  { id: 'pgup', label: 'PgUp', mta: 'pgup', ahk: 'PgUp', code: 'PageUp' },
  { id: 'delete', label: 'Del', mta: 'delete', ahk: 'Delete', code: 'Delete' },
  { id: 'end', label: 'End', mta: 'end', ahk: 'End', code: 'End' },
  { id: 'pgdn', label: 'PgDn', mta: 'pgdn', ahk: 'PgDn', code: 'PageDown' },

  // Numpad
  { id: 'num_0', label: 'Num 0', mta: 'num_0', ahk: 'Numpad0', code: 'Numpad0', width: 2 },
  { id: 'num_1', label: 'Num 1', mta: 'num_1', ahk: 'Numpad1', code: 'Numpad1' },
  { id: 'num_2', label: 'Num 2', mta: 'num_2', ahk: 'Numpad2', code: 'Numpad2' },
  { id: 'num_3', label: 'Num 3', mta: 'num_3', ahk: 'Numpad3', code: 'Numpad3' },
  { id: 'num_4', label: 'Num 4', mta: 'num_4', ahk: 'Numpad4', code: 'Numpad4' },
  { id: 'num_5', label: 'Num 5', mta: 'num_5', ahk: 'Numpad5', code: 'Numpad5' },
  { id: 'num_6', label: 'Num 6', mta: 'num_6', ahk: 'Numpad6', code: 'Numpad6' },
  { id: 'num_7', label: 'Num 7', mta: 'num_7', ahk: 'Numpad7', code: 'Numpad7' },
  { id: 'num_8', label: 'Num 8', mta: 'num_8', ahk: 'Numpad8', code: 'Numpad8' },
  { id: 'num_9', label: 'Num 9', mta: 'num_9', ahk: 'Numpad9', code: 'Numpad9' },
  { id: 'num_add', label: 'Num +', mta: 'num_add', ahk: 'NumpadAdd', code: 'NumpadAdd' },
  { id: 'num_sub', label: 'Num -', mta: 'num_sub', ahk: 'NumpadSub', code: 'NumpadSub' },
  { id: 'num_mul', label: 'Num *', mta: 'num_mul', ahk: 'NumpadMult', code: 'NumpadMult' },
  { id: 'num_div', label: 'Num /', mta: 'num_div', ahk: 'NumpadDiv', code: 'NumpadDiv' },
  { id: 'num_dec', label: 'Num .', mta: 'num_dec', ahk: 'NumpadDot', code: 'NumpadDecimal' },

  // Extra mouse buttons
  { id: 'mouse2', label: 'Mouse 2', mta: 'mouse2', ahk: 'RButton', code: 'Mouse2' },
  { id: 'mouse4', label: 'Mouse 4', mta: 'mouse4', ahk: 'XButton1', code: 'Mouse4' },
  { id: 'wheel_up', label: 'SCR-UP', mta: 'mouse_wheel_up', ahk: 'WheelUp', code: 'WheelUp' },
  { id: 'wheel_down', label: 'SCR-DOWN', mta: 'mouse_wheel_down', ahk: 'WheelDown', code: 'WheelDown' },
];

export const KEY_BY_ID: Record<string, KeyDefinition> = Object.fromEntries(
  KEY_DEFINITIONS.map((k) => [k.id, k])
);

export const KEY_BY_CODE: Record<string, KeyDefinition> = Object.fromEntries(
  KEY_DEFINITIONS.map((k) => [k.code, k])
);

export function getKeyLabel(keyId: string): string {
  return KEY_BY_ID[keyId]?.label ?? keyId.toUpperCase();
}

export function getMtaKey(keyId: string): string {
  return KEY_BY_ID[keyId]?.mta ?? keyId;
}

export function getAhkKey(keyId: string): string {
  return KEY_BY_ID[keyId]?.ahk ?? keyId;
}

export const KEYBOARD_ROWS: string[][] = [
  ['f1', 'f2', 'f3', 'f4', 'f5', 'f6', 'f7', 'f8', 'f9', 'f10', 'f11', 'f12'],
  ['1', '2', '3', '4', '5', '6', '7', '8', '9', '0', '-', '=', 'backspace'],
  ['tab', 'q', 'w', 'e', 'r', 't', 'y', 'u', 'i', 'o', 'p'],
  ['capslock', 'a', 's', 'd', 'f', 'g', 'h', 'j', 'k', 'l', ';', 'enter'],
  ['lshift', 'z', 'x', 'c', 'v', 'b', 'n', 'm', ',', '.', 'rshift'],
  ['lctrl', 'lalt', 'space', 'ralt', 'rctrl'],
];

export const NUMPAD_ROWS: string[][] = [
  ['num_div', 'num_mul', 'num_sub'],
  ['num_7', 'num_8', 'num_9'],
  ['num_4', 'num_5', 'num_6'],
  ['num_1', 'num_2', 'num_3'],
  ['num_0', 'num_dec', 'num_add'],
];

export const NAV_KEYS: string[] = ['insert', 'home', 'pgup', 'delete', 'end', 'pgdn'];

export const RECOMMENDED_EXTRA_KEYS: string[] = [
  'mouse4',
  'num_1',
  'num_2',
  'num_3',
  'num_4',
  'num_5',
  'num_6',
  'num_7',
  'num_8',
  'num_9',
  'f1',
  'f2',
  'f3',
  'f4',
  'f5',
  'f6',
  'f7',
  'f9',
  'f10',
  'j',
  'k',
  'l',
  'x',
  'z',
  'u',
  'o',
  'p',
];
