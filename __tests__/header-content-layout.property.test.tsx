import { HeaderContentLayout } from '@/components/layouts/HeaderContentLayout';
import { render } from '@testing-library/react-native';
import fc from 'fast-check';
import { KeyboardAvoidingView, Platform } from 'react-native';

describe('Feature: unified-ux-system, HeaderContentLayout Properties', () => {
  describe('Property 26: Layout Safe Area Handling', () => {
    it('should always render header and scroll container for valid title values', () => {
      fc.assert(
        fc.property(fc.string({ minLength: 1, maxLength: 40 }), (title) => {
          const { getByTestId } = render(
            <HeaderContentLayout title={title}>
              <></>
            </HeaderContentLayout>,
          );

          expect(getByTestId('header-content-layout-header')).toBeTruthy();

          const scrollView = getByTestId('header-content-layout-scrollview');
          expect(scrollView).toBeTruthy();
          expect(scrollView.props.contentInsetAdjustmentBehavior).toBe('automatic');
          expect(scrollView.props.keyboardShouldPersistTaps).toBe('handled');
        }),
        { numRuns: 75 },
      );
    });

    it('should include refresh control only when onRefresh is provided', () => {
      fc.assert(
        fc.property(fc.boolean(), (hasRefresh) => {
          const props = hasRefresh
            ? { onRefresh: jest.fn(), refreshing: false }
            : {};

          const { getByTestId } = render(
            <HeaderContentLayout title="Layout" {...props}>
              <></>
            </HeaderContentLayout>,
          );

          const scrollView = getByTestId('header-content-layout-scrollview');

          if (hasRefresh) {
            expect(scrollView.props.refreshControl).toBeTruthy();
          } else {
            expect(scrollView.props.refreshControl).toBeUndefined();
          }
        }),
        { numRuns: 60 },
      );
    });
  });

  describe('Property 27: Layout Keyboard Avoidance', () => {
    const originalOS = Platform.OS;

    afterEach(() => {
      Object.defineProperty(Platform, 'OS', {
        value: originalOS,
        configurable: true,
      });
    });

    it('should set keyboard behavior based on platform and enabled flag', () => {
      fc.assert(
        fc.property(fc.constantFrom('ios', 'android'), fc.boolean(), (os, enabled) => {
          Object.defineProperty(Platform, 'OS', {
            value: os,
            configurable: true,
          });

          const { UNSAFE_getByType } = render(
            <HeaderContentLayout title="Keyboard" keyboardAvoidingEnabled={enabled}>
              <></>
            </HeaderContentLayout>,
          );

          const keyboardView = UNSAFE_getByType(KeyboardAvoidingView);
          expect(keyboardView.props.enabled).toBe(enabled);
          expect(keyboardView.props.behavior).toBe(os === 'ios' ? 'padding' : 'height');
        }),
        { numRuns: 50 },
      );
    });
  });
});
