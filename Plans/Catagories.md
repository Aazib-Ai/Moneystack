Category Features: UI/UX and Data Flow Documentation
This document outlines the design decisions, user experience patterns, and technical data flow regarding the Category system for Moneystack. Categories are the fundamental classification layer for all financial data, driving analytics like the 50/30/20 rule and Conscious Spending.
1. User Interface and Experience (UI/UX)
The category system is designed to be visually distinct, highly customizable, and deeply integrated into the budgeting workflow using a mobile-first card layout.
A. Category Management Screen
Location: /settings/categories/
Tabbed Organization: The interface splits categories into two distinct tabs: Income and Expense.
User can create categories, there should be some default categories also, most general
Custom and Default categories are treated equally. They are sorted alphabetically or by frequency of use, rather than separated, to maintain muscle memory.
B. List Item Design (The Two-Row Card)
To solve mobile screen real estate issues, each category is displayed as a card with two distinct rows:
Row 1: Identity & Edit
Iconography: Large rounded square containing the category emoji/icon and assigned color.
Name: Bold text (e.g., "Dining Out").
Edit Action: A "Pencil" icon opens the Edit Modal.
Row 2: Controls (Expense Tab Only)
Budget Engine Toggle: A segmented control to classify the category’s impact on the 50/30/20 rule:
Need: Essential survival expenses (Rent, Groceries).
Want: Discretionary lifestyle spending (Dining out, Movies).
Exclude: Non-budget items (Taxes, Reimbursable work expenses). Replaces the confusing "N/A".
"Money Dial" (Heart): A Heart toggle. If active, it marks this category as a "High Value" area. This sets the default state for new transactions in this category.
Visibility Switch: Toggles the isVisible status. Hidden categories do not appear in dropdowns but retain historical data.
C. Creation and Editing Modal
Name Input: Standard text input with validation to prevent duplicates.
Visual Customization:
Icon Grid: Scrollable grid of emojis/icons.
Color Picker: Palette selection updates the preview immediately.
Type Selection: Radio buttons for "Income" vs "Expense".
Logic: Users can switch types, but the backend will block the request if existing transactions create a conflict.
D. The "Safe Delete" Flow (Critical UX)
We strictly avoid "orphaning" data.
User Action: User clicks "Delete" on a category.
System Check: The system queries transactions for any records linked to this Category ID.
Branch A (Safe): If no transactions exist, the category is deleted immediately.
Branch B (Migration Required): If transactions exist, a Migration Modal appears:
Message: "This category contains 15 transactions. Where should they be moved?"
Action: User selects a destination category (or "Uncategorized") from a dropdown.
Result: Transactions are updated to the new ID, then the old category is deleted.

2. Transaction Association & Filtering
A. Quick Assignment
On the main Transaction table, clicking a category name opens a CategoryPopover.
B. Smart Filtering
Standard Rule: If the transaction is negative (Expense), show Expense categories.
Refund Exception: If the transaction is positive (Income) but the description contains keywords like "Refund" or "Return," the list allows selecting Expense categories to properly offset the original spending.
C. The "Cascading Love" Logic
To handle granularity without tedious manual input:
Category Default: Setting the "Heart" on the Category Card sets the default isMoneyDial value to true for all future transactions created in that category.
Transaction Override: The user can toggle the Heart off on specific transactions (e.g., a bad meal in a "Loved" category) without affecting the global setting.

3. Data Architecture and Flow (Convex Backend)
The category data acts as a relational link between raw transactions and derived analytics.
A. Schema Definition
The source of truth is the Convex Database, not local state.
Table: categories
_id: System ID.
userId: Link to User.
name: String.
type: 'income' | 'expense'.
budgetRule: 'need' | 'want' | 'exclude'.
isMoneyDial: Boolean (Default preference).
isVisible: Boolean (Soft delete status).
B. Initialization (Seeding)
New User Signup: A backend mutation seedCategories runs immediately.
Action: It copies a master list of "Default Categories" into the user's specific categories table.
Result: The user starts with a populated list that they can fully edit or delete (unlike a hardcoded system default list).
C. Analytics Integration (Derived Data)
The useFinancialSnapshot hook (or backend aggregation) calculates totals based on category metadata:
50/30/20 Calculation:
Sum of transactions where category.budgetRule === 'need' $\rightarrow$ Needs Bucket.
Sum of transactions where category.budgetRule === 'want' $\rightarrow$ Wants Bucket.
Transactions where category.budgetRule === 'exclude' are ignored in this specific calculation.
Conscious Spending:
The "Mindful Spending Meter" sums all transactions where the Transaction level isMoneyDial is true.