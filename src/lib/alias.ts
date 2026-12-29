const ANIMALS = [
  "Owl",
  "Fox",
  "Wolf",
  "Cat",
  "Deer",
  "Raven",
  "Tiger",
  "Panda",
  "Hawk",
  "Lynx",
  "Otter",
  "Koala",
  "Falcon",
  "Panther",
  "Sparrow",
  "Dolphin",
];

export function hashString(input: string): number {
  let h = 2166136261;
  for (let i = 0; i < input.length; i++) {
    h ^= input.charCodeAt(i);
    h = Math.imul(h, 16777619);
  }
  return h >>> 0;
}

export function aliasFor(deviceId: string): string {
  const h = hashString(deviceId);
  const animal = ANIMALS[h % ANIMALS.length];
  const num = 1000 + (h % 9000);
  return `Anonymous ${animal} #${num}`;
}

export const DEVICE_ID_RE =
  /^[0-9a-f]{8}-[0-9a-f]{4}-[1-8][0-9a-f]{3}-[89ab][0-9a-f]{3}-[0-9a-f]{12}$/i;

export function isDeviceId(value: string | null | undefined): value is string {
  return !!value && (DEVICE_ID_RE.test(value) || /^seed-[a-z0-9-]{3,40}$/.test(value));
}

export function isUuid(value: string | null | undefined): value is string {
  return !!value && DEVICE_ID_RE.test(value);
}
