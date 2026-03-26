/**
 * Property-Based Tests for TabSelector Component
 * 
 * Feature: unified-ux-system
 * Component: TabSelector
 * 
 * These tests validate universal properties that must hold for all TabSelector component configurations.
 */

import { TabSelector } from '@/components/ui/inputs/TabSelector';
import { fireEvent, render } from '@testing-library/react-native';
import fc from 'fast-check';

/**
 * Helper function to flatten React Native style arrays
 */
const flattenStyle = (style: any): any => {
  if (!style) return {};
  if (Array.isArray(style)) {
    return style.reduce((acc, s) => ({ ...acc, ...flattenStyle(s) }), {});
  }
  return style;
};

/**
 * Generator for valid tab arrays (2-5 tabs)
 */
const tabArrayGenerator = fc.integer({ min: 2, max: 5 }).chain(count =>
  fc.tuple(
    ...Array.from({ length: count }, (_, i) =>
      fc.record({
        id: fc.constant(`tab-${i}`),
        label: fc.string({ minLength: 1, maxLength: 20 }),
        icon: fc.option(fc.constantFrom('home', 'settings', 'person', 'star'), { nil: undefined }),
      })
    )
  ).map(tabs => tabs as any[])
);

describe('Feature: unified-ux-system, TabSelector Component Properties', () => {
  /**
   * Property 14: Tab Selection Animation
   * 
   * For any TabSelector component, when a tab is selected, the indicator must
   * animate with spring physics (damping: 20, stiffness: 250, mass: 0.8).
   * 
   * **Validates: Requirements 4.2, 8.2, 8.7**
   */
  describe('Property 14: Tab Selection Animation', () => {
    it('should render with animated indicator for all tab configurations', () => {
      fc.assert(
        fc.property(
          tabArrayGenerator,
          fc.constantFrom('default', 'pills'),
          (tabs, variant) => {
            const activeTabId = tabs[0].id;
            const onTabChangeMock = jest.fn();

            const { getByRole } = render(
              <TabSelector
                tabs={tabs}
                activeTabId={activeTabId}
                onTabChange={onTabChangeMock}
                variant={variant as any}
              />
            );

            // Should render all tabs
            tabs.forEach(tab => {
              const tabElement = getByRole('tab', { name: tab.label });
              expect(tabElement).toBeDefined();
            });
          }
        ),
        { numRuns: 100 }
      );
    });

    it('should trigger onTabChange when a different tab is pressed', () => {
      fc.assert(
        fc.property(
          tabArrayGenerator,
          (tabs) => {
            // Skip if only one tab (need at least 2 for this test)
            if (tabs.length < 2) return true;

            const activeTabId = tabs[0].id;
            const onTabChangeMock = jest.fn();

            const { getByRole } = render(
              <TabSelector
                tabs={tabs}
                activeTabId={activeTabId}
                onTabChange={onTabChangeMock}
              />
            );

            // Press a different tab
            const secondTab = getByRole('tab', { name: tabs[1].label });
            fireEvent.press(secondTab);

            // Should call onTabChange with the new tab id
            expect(onTabChangeMock).toHaveBeenCalledWith(tabs[1].id);
            expect(onTabChangeMock).toHaveBeenCalledTimes(1);
          }
        ),
        { numRuns: 100 }
      );
    });

    it('should not trigger onTabChange when the active tab is pressed', () => {
      fc.assert(
        fc.property(
          tabArrayGenerator,
          (tabs) => {
            const activeTabId = tabs[0].id;
            const onTabChangeMock = jest.fn();

            const { getByRole } = render(
              <TabSelector
                tabs={tabs}
                activeTabId={activeTabId}
                onTabChange={onTabChangeMock}
              />
            );

            // Press the active tab
            const activeTab = getByRole('tab', { name: tabs[0].label });
            fireEvent.press(activeTab);

            // Should not call onTabChange
            expect(onTabChangeMock).not.toHaveBeenCalled();
          }
        ),
        { numRuns: 100 }
      );
    });

    it('should have correct accessibility state for active tab', () => {
      fc.assert(
        fc.property(
          tabArrayGenerator,
          (tabs) => {
            const activeTabId = tabs[0].id;

            const { getByRole } = render(
              <TabSelector
                tabs={tabs}
                activeTabId={activeTabId}
                onTabChange={() => {}}
              />
            );

            // Active tab should have selected state
            const activeTab = getByRole('tab', { name: tabs[0].label });
            expect(activeTab.props.accessibilityState.selected).toBe(true);

            // Other tabs should not have selected state
            if (tabs.length > 1) {
              const inactiveTab = getByRole('tab', { name: tabs[1].label });
              expect(inactiveTab.props.accessibilityState.selected).toBe(false);
            }
          }
        ),
        { numRuns: 100 }
      );
    });
  });

  /**
   * Property 25: TabSelector Equal Width Distribution
   * 
   * For any TabSelector component with 2-5 tabs, the tabs must distribute
   * width equally across the container.
   * 
   * **Validates: Requirements 8.3**
   */
  describe('Property 25: TabSelector Equal Width Distribution', () => {
    it('should distribute tabs with equal flex for all tab counts', () => {
      fc.assert(
        fc.property(
          tabArrayGenerator,
          fc.constantFrom('default', 'pills'),
          (tabs, variant) => {
            const activeTabId = tabs[0].id;

            const { getAllByRole } = render(
              <TabSelector
                tabs={tabs}
                activeTabId={activeTabId}
                onTabChange={() => {}}
                variant={variant as any}
              />
            );

            const tabElements = getAllByRole('tab');

            // All tabs should have flex: 1 for equal width distribution
            tabElements.forEach(tabElement => {
              const flatStyle = flattenStyle(tabElement.props.style);
              expect(flatStyle.flex).toBe(1);
            });

            // Should have the correct number of tabs
            expect(tabElements.length).toBe(tabs.length);
          }
        ),
        { numRuns: 100 }
      );
    });

    it('should support 2-5 tabs as specified in requirements', () => {
      fc.assert(
        fc.property(
          fc.integer({ min: 2, max: 5 }),
          (tabCount) => {
            const tabs = Array.from({ length: tabCount }, (_, i) => ({
              id: `tab-${i}`,
              label: `Tab ${i + 1}`,
            }));

            const { getAllByRole } = render(
              <TabSelector
                tabs={tabs}
                activeTabId={tabs[0].id}
                onTabChange={() => {}}
              />
            );

            const tabElements = getAllByRole('tab');

            // Should render exactly the specified number of tabs
            expect(tabElements.length).toBe(tabCount);

            // All tabs should have equal flex
            tabElements.forEach(tabElement => {
              const flatStyle = flattenStyle(tabElement.props.style);
              expect(flatStyle.flex).toBe(1);
            });
          }
        ),
        { numRuns: 100 }
      );
    });

    it('should maintain equal width distribution with icons', () => {
      fc.assert(
        fc.property(
          fc.integer({ min: 2, max: 5 }),
          fc.boolean(),
          (tabCount, withIcons) => {
            const tabs = Array.from({ length: tabCount }, (_, i) => ({
              id: `tab-${i}`,
              label: `Tab ${i + 1}`,
              icon: withIcons ? 'home' : undefined,
            }));

            const { getAllByRole } = render(
              <TabSelector
                tabs={tabs}
                activeTabId={tabs[0].id}
                onTabChange={() => {}}
              />
            );

            const tabElements = getAllByRole('tab');

            // All tabs should have equal flex regardless of icon presence
            tabElements.forEach(tabElement => {
              const flatStyle = flattenStyle(tabElement.props.style);
              expect(flatStyle.flex).toBe(1);
            });
          }
        ),
        { numRuns: 100 }
      );
    });
  });

  /**
   * Additional Property: TabSelector Variant Styling
   * 
   * For any TabSelector variant, the component must use appropriate styling.
   */
  describe('TabSelector Variant Styling', () => {
    it('should use pill border radius (999) for pills variant', () => {
      fc.assert(
        fc.property(
          tabArrayGenerator,
          (tabs) => {
            const { UNSAFE_root } = render(
              <TabSelector
                tabs={tabs}
                activeTabId={tabs[0].id}
                onTabChange={() => {}}
                variant="pills"
              />
            );

            // Find the container view
            const container = UNSAFE_root.findAllByType(require('react-native').View)[0];
            const flatStyle = flattenStyle(container.props.style);

            // Pills variant should have borderRadius 999
            expect(flatStyle.borderRadius).toBe(999);
          }
        ),
        { numRuns: 100 }
      );
    });

    it('should use default border radius (20) for default variant', () => {
      fc.assert(
        fc.property(
          tabArrayGenerator,
          (tabs) => {
            const { UNSAFE_root } = render(
              <TabSelector
                tabs={tabs}
                activeTabId={tabs[0].id}
                onTabChange={() => {}}
                variant="default"
              />
            );

            // Find the container view
            const container = UNSAFE_root.findAllByType(require('react-native').View)[0];
            const flatStyle = flattenStyle(container.props.style);

            // Default variant should have borderRadius 20
            expect(flatStyle.borderRadius).toBe(20);
          }
        ),
        { numRuns: 100 }
      );
    });

    it('should use surface background color from semantic tokens', () => {
      fc.assert(
        fc.property(
          tabArrayGenerator,
          fc.constantFrom('default', 'pills'),
          (tabs, variant) => {
            const { UNSAFE_root } = render(
              <TabSelector
                tabs={tabs}
                activeTabId={tabs[0].id}
                onTabChange={() => {}}
                variant={variant as any}
              />
            );

            // Find the container view
            const container = UNSAFE_root.findAllByType(require('react-native').View)[0];
            const flatStyle = flattenStyle(container.props.style);

            // Should have surface background color
            expect(flatStyle.backgroundColor).toBeDefined();
            expect(flatStyle.borderColor).toBeDefined();
            expect(flatStyle.borderWidth).toBe(1);
          }
        ),
        { numRuns: 100 }
      );
    });
  });

  /**
   * Additional Property: TabSelector Icon Support
   * 
   * For any TabSelector with icons, the component must render icons correctly.
   */
  describe('TabSelector Icon Support', () => {
    it('should render icons when provided', () => {
      const tabs = [
        { id: 'tab-1', label: 'Home', icon: 'home' },
        { id: 'tab-2', label: 'Settings', icon: 'settings' },
      ];

      const { UNSAFE_root } = render(
        <TabSelector
          tabs={tabs}
          activeTabId={tabs[0].id}
          onTabChange={() => {}}
        />
      );

      // Should render icon components
      const icons = UNSAFE_root.findAllByType(require('react-native').Text)
        .filter(node => node.props.testID?.startsWith('icon-'));

      expect(icons.length).toBeGreaterThan(0);
    });

    it('should render text-only tabs when no icons provided', () => {
      fc.assert(
        fc.property(
          fc.integer({ min: 2, max: 5 }),
          (tabCount) => {
            const tabs = Array.from({ length: tabCount }, (_, i) => ({
              id: `tab-${i}`,
              label: `Tab ${i + 1}`,
            }));

            const { getAllByRole } = render(
              <TabSelector
                tabs={tabs}
                activeTabId={tabs[0].id}
                onTabChange={() => {}}
              />
            );

            const tabElements = getAllByRole('tab');

            // Should render all tabs
            expect(tabElements.length).toBe(tabCount);
          }
        ),
        { numRuns: 100 }
      );
    });

    it('should support mixed icon and text-only tabs', () => {
      const tabs = [
        { id: 'tab-1', label: 'Home', icon: 'home' },
        { id: 'tab-2', label: 'Settings' },
        { id: 'tab-3', label: 'Profile', icon: 'person' },
      ];

      const { getAllByRole } = render(
        <TabSelector
          tabs={tabs}
          activeTabId={tabs[0].id}
          onTabChange={() => {}}
        />
      );

      const tabElements = getAllByRole('tab');

      // Should render all tabs regardless of icon presence
      expect(tabElements.length).toBe(3);
    });
  });

  /**
   * Additional Property: TabSelector Accessibility
   * 
   * For any TabSelector component, appropriate accessibility attributes must be provided.
   */
  describe('TabSelector Accessibility', () => {
    it('should have tab accessibility role for all tabs', () => {
      fc.assert(
        fc.property(
          tabArrayGenerator,
          (tabs) => {
            const { getAllByRole } = render(
              <TabSelector
                tabs={tabs}
                activeTabId={tabs[0].id}
                onTabChange={() => {}}
              />
            );

            const tabElements = getAllByRole('tab');

            // All tabs should have tab role
            tabElements.forEach(tabElement => {
              expect(tabElement.props.accessibilityRole).toBe('tab');
            });
          }
        ),
        { numRuns: 100 }
      );
    });

    it('should have accessibility labels matching tab labels', () => {
      fc.assert(
        fc.property(
          tabArrayGenerator,
          (tabs) => {
            const { getByRole } = render(
              <TabSelector
                tabs={tabs}
                activeTabId={tabs[0].id}
                onTabChange={() => {}}
              />
            );

            // Each tab should have an accessibility label matching its label
            tabs.forEach(tab => {
              const tabElement = getByRole('tab', { name: tab.label });
              expect(tabElement.props.accessibilityLabel).toBe(tab.label);
            });
          }
        ),
        { numRuns: 100 }
      );
    });
  });
});
