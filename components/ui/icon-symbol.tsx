// components/ui/icon-symbol.tsx
import MaterialIcons from '@expo/vector-icons/MaterialIcons';
import { SymbolViewProps, SymbolWeight } from 'expo-symbols';
import { ComponentProps } from 'react';
import { OpaqueColorValue, StyleProp, TextStyle } from 'react-native';

type IconMapping = Record<SymbolViewProps['name'], ComponentProps<typeof MaterialIcons>['name']>;
export type IconSymbolName = keyof typeof MAPPING;

/**
 * Полный маппинг SF Symbols → Material Icons для AI Brush.
 * Охватывает все иконки, используемые в приложении.
 */
const MAPPING = {
  // Основная навигация (таб-бар)
  'house.fill': 'home',
  'photo': 'photo',
  'wand.and.stars': 'auto-awesome',
  'square.grid.2x2': 'grid-on',
  'book.fill': 'menu-book',

  // Действия
  'arrow.down.to.line': 'save-alt',
  'paperplane.fill': 'send',
  'trash': 'delete',
  'doc.on.doc': 'content-copy',
  'square.and.arrow.up': 'share',
  'heart': 'favorite-border',
  'heart.fill': 'favorite',

  // Информационные и статусы
  'info.circle': 'info',
  'xmark.circle.fill': 'cancel',
  'checkmark.circle.fill': 'check-circle',
  'exclamationmark.triangle': 'warning',
  'star.fill': 'star',

  // Навигационные стрелки
  'chevron.right': 'chevron-right',
  'chevron.left.forwardslash.chevron.right': 'code',

  // Дополнительные иконки
  'gear': 'settings',
  'person.fill': 'person',
  'magnifyingglass': 'search',
  'list-outline': 'list',
  'grid-outline': 'grid-on',
  'calendar-outline': 'calendar-today',
  'heart-outline': 'favorite-border',
  'download-outline': 'file-download',
} as const satisfies IconMapping;

/**
 * Компонент иконки с автоматическим выбором между SF Symbols (iOS) и Material Icons (Android/Web).
 */
export function IconSymbol({
  name,
  size = 24,
  color,
  style,
  weight,
}: {
  name: IconSymbolName;
  size?: number;
  color: string | OpaqueColorValue;
  style?: StyleProp<TextStyle>;
  weight?: SymbolWeight;
}) {
  // Проверяем наличие иконки в маппинге, иначе fallback на 'help'
  const materialIconName = MAPPING[name] || 'help';

  return <MaterialIcons color={color} size={size} name={materialIconName} style={style} />;
}

// Экспорт маппинга для возможного внешнего использования
export { MAPPING };
