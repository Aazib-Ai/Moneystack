# Amortization Schedule UI Guide

## Overview
The amortization schedule provides a detailed month-by-month breakdown of loan payments, showing how each payment is split between principal and interest.

## UI Components

### 1. Collapsed State (Default)
```
┌─────────────────────────────────────────────────────┐
│ 📅 Amortization Schedule              📥  ▼         │
│    12 payments • PKR 15,234 total interest          │
└─────────────────────────────────────────────────────┘
```

**Features:**
- Calendar icon for quick recognition
- Payment count and total interest at a glance
- Download button for Excel export
- Chevron indicates expandable state

### 2. Expanded State

```
┌─────────────────────────────────────────────────────┐
│ 📅 Amortization Schedule              📥  ▲         │
│    12 payments • PKR 15,234 total interest          │
├─────────────────────────────────────────────────────┤
│ MONTH / DATE              PAYMENT BREAKDOWN         │
├─────────────────────────────────────────────────────┤
│ ┌──┐                                                │
│ │ 1│ Jan 2026                                       │
│ └──┘ Balance: PKR 100,000 → PKR 91,532             │
│                              PKR 8,791              │
│                    P: PKR 7,532  I: PKR 1,259      │
├─────────────────────────────────────────────────────┤
│ ┌──┐                                                │
│ │ 2│ Feb 2026                                       │
│ └──┘ Balance: PKR 91,532 → PKR 83,001              │
│                              PKR 8,791              │
│                    P: PKR 7,595  I: PKR 1,196      │
├─────────────────────────────────────────────────────┤
│ ... (scrollable)                                    │
├─────────────────────────────────────────────────────┤
│ Total Payments:                    PKR 105,492     │
│ Total Principal:                   PKR 100,000     │
│ Total Interest:                    PKR 5,492       │
└─────────────────────────────────────────────────────┘
```

### 3. Payment Status Indicators

#### Paid Payment
```
┌─────────────────────────────────────────────────────┐
│ ┌──┐                    [Light green background]   │
│ │✓1│ Jan 2026                                       │
│ └──┘ Balance: PKR 100,000 → PKR 91,532             │
│                              PKR 8,791              │
│                    P: PKR 7,532  I: PKR 1,259      │
└─────────────────────────────────────────────────────┘
```
- Green checkmark badge
- Light green background
- Indicates payment has been logged

#### Extra Payment
```
┌─────────────────────────────────────────────────────┐
│ ┌──┐                    [Light lime background]    │
│ │ 3│ Mar 2026 [EXTRA]                               │
│ └──┘ Balance: PKR 75,234 → PKR 61,443              │
│                              PKR 15,791             │
│                    P: PKR 14,532  I: PKR 1,259     │
└─────────────────────────────────────────────────────┘
```
- "EXTRA" badge with primary color
- Light primary color background
- Indicates additional payment beyond EMI

#### Pending Payment
```
┌─────────────────────────────────────────────────────┐
│ ┌──┐                    [Default background]       │
│ │ 4│ Apr 2026                                       │
│ └──┘ Balance: PKR 61,443 → PKR 52,652              │
│                              PKR 8,791              │
│                    P: PKR 7,532  I: PKR 1,259      │
└─────────────────────────────────────────────────────┘
```
- Gray month badge
- Default background
- Indicates future payment

## Color Coding

### Principal (Green)
- Represents the portion of payment that reduces the loan balance
- Color: `theme.colors.income` (typically green)
- Format: `P: PKR X,XXX`

### Interest (Red)
- Represents the cost of borrowing
- Color: `theme.colors.expense` (typically red)
- Format: `I: PKR X,XXX`

## Excel Export

### Export Dialog
```
┌─────────────────────────────────────────────────────┐
│                  Export Schedule                    │
│                                                     │
│  Export the complete amortization schedule as an   │
│  Excel file?                                        │
│                                                     │
│              [Cancel]    [Export]                   │
└─────────────────────────────────────────────────────┘
```

### Excel File Structure

```
Amortization Schedule
Loan Name:          Car Loan
Lender:             ABC Bank
Principal Amount:   100000
Interest Rate:      10%
Term:               12 months
Monthly EMI:        8791.59
Start Date:         Jan 1, 2026

Month | Date        | Beginning Balance | Payment  | Principal | Interest | Ending Balance | Status
------|-------------|-------------------|----------|-----------|----------|----------------|--------
1     | Jan 1, 2026 | 100000.00        | 8791.59  | 7532.26   | 1259.33  | 92467.74      | Pending
2     | Feb 1, 2026 | 92467.74         | 8791.59  | 7595.53   | 1196.06  | 84872.21      | Pending
...

Summary
Total Payments:     105492.00
Total Principal:    100000.00
Total Interest:     5492.00
Number of Payments: 12
```

## Responsive Design

### Mobile (< 768px)
- Full width layout
- Stacked information
- Touch-friendly tap targets (44px minimum)
- Scrollable content area

### Tablet/Desktop (≥ 768px)
- Same layout (optimized for mobile-first)
- Better readability with larger text
- More visible at once

## Accessibility

### Screen Readers
- Semantic HTML structure
- ARIA labels for interactive elements
- Descriptive button text

### Color Contrast
- All text meets WCAG AA standards
- Color is not the only indicator (icons + text)

### Keyboard Navigation
- Tab through interactive elements
- Enter/Space to expand/collapse
- Focus indicators visible

## User Interactions

### Expand/Collapse
1. Tap anywhere on the header
2. Schedule animates open/closed
3. Chevron icon rotates

### Export
1. Tap download icon
2. Confirmation dialog appears
3. File generates and share sheet opens
4. User can save or share the file

### Scroll
1. When expanded, content is scrollable
2. Maximum height: 400px
3. Nested scroll enabled for compatibility

## Performance

### Optimization
- Virtualized list for long schedules (future enhancement)
- Memoized calculations
- Efficient re-renders

### Loading States
- Export button shows hourglass icon during export
- Button disabled during export
- No blocking UI

## Error Handling

### Export Errors
```
┌─────────────────────────────────────────────────────┐
│                  Export Failed                      │
│                                                     │
│  Unable to export the amortization schedule.       │
│  Please try again.                                  │
│                                                     │
│                    [OK]                             │
└─────────────────────────────────────────────────────┘
```

### Empty Schedule
- Shows message: "No payment schedule available"
- Suggests checking loan details

## Best Practices

### For Users
1. Review the schedule before making extra payments
2. Export for record-keeping
3. Compare with lender's schedule
4. Track paid vs pending payments

### For Developers
1. Always pass both `schedule` and `loan` props
2. Ensure schedule is generated with current payments
3. Handle edge cases (0% interest, very long terms)
4. Test export on both iOS and Android
