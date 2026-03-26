/**
 * UI Components Index
 *
 * Central exports for primitives, unified UX components, and animation building blocks.
 */

export { Text } from './Text';
export type { TextProps } from './Text';

export { Box } from './Box';
export type { BoxProps } from './Box';

export { ErrorMessage } from './ErrorMessage';

export { AnimatedCircleProgress } from './AnimatedCircleProgress';
export { AnimatedTabSelector } from './AnimatedTabSelector';
export { AuthCard } from './AuthCard';
export { AuthHeader } from './AuthHeader';
export { FluentEmoji } from './FluentEmoji';
export { IconSymbol } from './icon-symbol';
export { Input } from './Input';
export { SocialButton } from './SocialButton';

// Unified UX System Components
export { Button } from './inputs/Button';
export type { ButtonProps } from './inputs/Button';

export { TabSelector } from './inputs/TabSelector';
export type { TabOption, TabSelectorProps } from './inputs/TabSelector';

export { FAB } from './navigation/FAB';
export type { FABProps } from './navigation/FAB';

export { ScreenHeader } from './navigation/ScreenHeader';
export type { ScreenHeaderAction, ScreenHeaderProps } from './navigation/ScreenHeader';

export { BottomSheet } from './overlays/BottomSheet';
export type { BottomSheetProps } from './overlays/BottomSheet';

export { ToastContainer, ToastManager } from './overlays/Toast';
export type { ToastProps } from './overlays/Toast';

export { EmptyState } from './feedback/EmptyState';
export type { EmptyStateProps } from './feedback/EmptyState';

export { LoadingState } from './feedback/LoadingState';
export type { LoadingStateProps } from './feedback/LoadingState';

export { ProgressBar } from './feedback/ProgressBar';
export type { ProgressBarProps } from './feedback/ProgressBar';

// Alias for legacy naming in task docs
export { AnimatedCircleProgress as CircularProgress } from './AnimatedCircleProgress';

export { Card } from './display/Card';
export type { CardProps } from './display/Card';

export { Badge } from './display/Badge';
export type { BadgeProps } from './display/Badge';

export { Avatar } from './display/Avatar';
export type { AvatarProps } from './display/Avatar';

export { Chip } from './display/Chip';
export type { ChipProps } from './display/Chip';

export { Divider } from './display/Divider';
export type { DividerProps } from './display/Divider';

export { Icon } from './display/Icon';
export type { IconProps } from './display/Icon';

export { useScaleAnimation } from '../animations/hooks/useScaleAnimation';
export type { UseScaleAnimationConfig, UseScaleAnimationReturn } from '../animations/hooks/useScaleAnimation';

export { useFadeAnimation } from '../animations/hooks/useFadeAnimation';
export type { FadeDirection, UseFadeAnimationConfig, UseFadeAnimationReturn } from '../animations/hooks/useFadeAnimation';

export { useSlideAnimation } from '../animations/hooks/useSlideAnimation';
export type { SlideDirection, UseSlideAnimationConfig, UseSlideAnimationReturn } from '../animations/hooks/useSlideAnimation';

export { useSpringAnimation } from '../animations/hooks/useSpringAnimation';
export type { UseSpringAnimationConfig, UseSpringAnimationReturn } from '../animations/hooks/useSpringAnimation';

export { useSwipeGesture } from '../animations/gestures/useSwipeGesture';
export type { SwipeDirection, UseSwipeGestureConfig, UseSwipeGestureReturn } from '../animations/gestures/useSwipeGesture';

export { usePanGesture } from '../animations/gestures/usePanGesture';
export type { UsePanGestureConfig, UsePanGestureReturn } from '../animations/gestures/usePanGesture';

export { ANIMATION_CONFIGS, TOUCH_TARGET_SIZE } from '../animations/constants';

