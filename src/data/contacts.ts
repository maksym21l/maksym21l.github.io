export type Contact = {
  id: 'telegram' | 'phone' | 'instagram';
  label: string;
  value: string;
  href: string;
  hint: string;
};

export const contacts: Contact[] = [
  { id: 'telegram', label: 'Telegram', value: '@maks1i_k', href: 'https://t.me/maks1i_k', hint: 'Напишіть у будь-який час' },
  { id: 'phone', label: 'Подзвонити', value: '+380 93 627 36 71', href: 'tel:+380936273671', hint: 'Дзвінок на мобільний' },
  { id: 'instagram', label: 'Instagram', value: '@maksss1im.rrr', href: 'https://instagram.com/maksss1im.rrr', hint: 'Можна написати в Direct' },
];
