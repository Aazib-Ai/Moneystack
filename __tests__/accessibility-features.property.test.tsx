import { render, renderHook } from '@testing-library/react-native';
import fc from 'fast-check';
import { useScaleAnimation } from '../components/animations/hooks/useScaleAnimation';
import { Input } from '../components/ui/Input';
import { Button } from '../components/ui/inputs/Button';
import { TabSelector } from '../components/ui/inputs/TabSelector';
import { ScreenHeader } from '../components/ui/navigation/ScreenHeader';

jest.mock('@/hooks/useReducedMotion', () => ({
  useReducedMotion: () => true,
}));

const flattenStyle = (style: any): any => {
  if (!style) return {};
  if (Array.isArray(style)) {
    return style.reduce((acc, item) => ({ ...acc, ...flattenStyle(item) }), {});
  }
  return style;
};

describe('Feature: unified-ux-system, Accessibility Properties', () => {
  describe('Property 68: Accessibility Labels', () => {
    it('should provide accessibility labels for interactive components', () => {
      fc.assert(
        fc.property(fc.string({ minLength: 1, maxLength: 30 }), (label) => {
          const { getByRole } = render(
            <Button variant="primary" onPress={() => {}} accessibilityLabel={label}>
              CTA
            </Button>,
          );

          expect(getByRole('button', { name: label })).toBeTruthy();
        }),
        { numRuns: 80 },
      );
    });
  });

  describe('Property 69: Accessibility Roles', () => {
    it('should apply semantic roles for button and tab interactions', () => {
      fc.assert(
        fc.property(fc.integer({ min: 2, max: 5 }), (count) => {
          const tabs = Array.from({ length: count }, (_, i) => ({
            id: `tab-${i}`,
            label: `Tab ${i}`,
          }));

          const { getByRole, getAllByRole, getByLabelText } = render(
            <>
              <Button variant="secondary" onPress={() => {}} accessibilityLabel="Action">
                Action
              </Button>
              <TabSelector tabs={tabs} activeTabId={tabs[0].id} onTabChange={() => {}} />
            </>,
          );

          expect(getByRole('button', { name: 'Action' })).toBeTruthy();
          expect(getByLabelText('Tab selector')).toBeTruthy();
          expect(getAllByRole('tab')).toHaveLength(count);
        }),
        { numRuns: 60 },
      );
    });
  });

  describe('Property 70: Screen Reader Navigation', () => {
    it('should expose navigable controls in a predictable header order', () => {
      const { getByRole, getByText } = render(
        <ScreenHeader
          title="Settings"
          showBackButton
          onBackPress={() => {}}
          rightActions={[
            { icon: 'search-outline', onPress: () => {}, accessibilityLabel: 'Search' },
            { icon: 'ellipsis-horizontal', onPress: () => {}, accessibilityLabel: 'More' },
          ]}
        />,
      );

      expect(getByRole('button', { name: 'Go back' })).toBeTruthy();
      expect(getByText('Settings')).toBeTruthy();
      expect(getByRole('button', { name: 'Search' })).toBeTruthy();
      expect(getByRole('button', { name: 'More' })).toBeTruthy();
    });
  });

  describe('Property 71: Minimum Touch Target Size', () => {
    it('should enforce >=44 touch targets on interactive controls', () => {
      const tabs = [
        { id: 'tab-1', label: 'One' },
        { id: 'tab-2', label: 'Two' },
      ];

      const { getByRole, getAllByRole, getByLabelText } = render(
        <>
          <Button variant="primary" onPress={() => {}} accessibilityLabel="Pay">
            Pay
          </Button>
          <TabSelector tabs={tabs} activeTabId="tab-1" onTabChange={() => {}} />
          <Input isPassword placeholder="Secret" />
        </>,
      );

      const button = getByRole('button', { name: 'Pay' });
      const buttonStyle = flattenStyle(button.props.style);
      expect(buttonStyle.minHeight).toBeGreaterThanOrEqual(44);

      const tabStyles = getAllByRole('tab').map((tab) => flattenStyle(tab.props.style));
      tabStyles.forEach((style) => expect(style.minHeight).toBeGreaterThanOrEqual(44));

      const passwordToggle = getByLabelText('Show password');
      const toggleStyle = flattenStyle(passwordToggle.props.style);
      expect(toggleStyle.minHeight).toBeGreaterThanOrEqual(44);
      expect(toggleStyle.minWidth).toBeGreaterThanOrEqual(44);
    });
  });

  describe('Property 72: Reduced Motion Support', () => {
    it('should avoid spring animation when reduced motion is enabled', () => {
      const reanimated = require('react-native-reanimated');
      const springSpy = jest.spyOn(reanimated, 'withSpring');

      const { result } = renderHook(() => useScaleAnimation());
      result.current.scaleDown();

      expect(springSpy).not.toHaveBeenCalled();
      springSpy.mockRestore();
    });
  });
});
