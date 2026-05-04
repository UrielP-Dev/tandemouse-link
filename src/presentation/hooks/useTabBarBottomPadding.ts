import { useSafeAreaInsets } from 'react-native-safe-area-context';
import { BOTTOM_TAB_BAR_HEIGHT } from '../navigation/tabTypes';

const EXTRA_SCROLL_GAP = 12;

export function useTabBarBottomPadding() {
  const insets = useSafeAreaInsets();
  return insets.bottom + BOTTOM_TAB_BAR_HEIGHT + EXTRA_SCROLL_GAP;
}
