# Point of Sales System - Design Guidelines

## Design Approach: Modern Dashboard System

**Selected Approach:** Design System (Material Design + Modern SaaS Dashboard Principles)

**Justification:** POS systems require efficiency, data density, and consistent patterns for rapid transaction processing. Drawing from Material Design's information architecture with modern SaaS dashboard aesthetics (Linear, Stripe Dashboard, Shopify Admin).

**Core Principles:**
- Speed-first interactions: minimize clicks, maximize visibility
- Glanceable information: critical metrics always visible
- Confident actions: clear visual feedback for all operations
- Professional credibility: clean, trustworthy aesthetic

---

## Color Palette

**Light Mode:**
- Primary: 220 90% 56% (confident blue for actions/CTA)
- Background: 0 0% 100% (pure white)
- Surface: 220 14% 96% (light gray cards)
- Border: 220 13% 91% (subtle dividers)
- Text Primary: 220 9% 16%
- Text Secondary: 220 9% 46%
- Success: 142 71% 45% (sales, stock increases)
- Warning: 38 92% 50% (low stock alerts)
- Error: 0 84% 60% (out of stock, failed transactions)

**Dark Mode:**
- Primary: 220 90% 56% (consistent blue)
- Background: 222 47% 11% (deep charcoal)
- Surface: 217 33% 17% (elevated cards)
- Border: 217 20% 25%
- Text Primary: 210 40% 98%
- Text Secondary: 215 20% 65%
- Success/Warning/Error: same hues, adjusted lightness for visibility

---

## Typography

**Font Family:**
- Primary: Inter (via Google Fonts CDN)
- Monospace: JetBrains Mono (for prices, SKUs, transaction IDs)

**Scale:**
- Hero/Dashboard Title: text-3xl font-bold (30px)
- Section Headers: text-xl font-semibold (20px)
- Card Titles: text-lg font-medium (18px)
- Body Text: text-base (16px)
- Secondary/Labels: text-sm (14px)
- Captions/Metadata: text-xs (12px)
- Prices: font-mono font-semibold

---

## Layout System

**Spacing Primitives:** Use Tailwind units of 2, 4, 6, 8, 12, 16, 20, 24

**Grid Structure:**
- Container: max-w-[1600px] mx-auto (wide for dashboard density)
- Sidebar: fixed w-64 (navigation, categories)
- Main Content: flex-1 with p-6 to p-8
- Cards: gap-6 for grid layouts

**Component Spacing:**
- Card padding: p-6
- Section margins: mb-8
- Input groups: space-y-4
- Button spacing: gap-3

---

## Component Library

### Navigation
**Top Bar (fixed):**
- Height: h-16
- Contains: Business name/logo, search bar, user profile, notifications bell, shift summary
- Background: surface color with border-b
- Search: prominent, w-96, with keyboard shortcuts hint

**Sidebar:**
- Categories: Dashboard, Sales, Products, Inventory, Customers, Reports, Settings
- Active state: bg-primary/10 with left border accent
- Icons: Heroicons (outline style, 20px)

### Dashboard Cards
**Metric Cards (4-column grid on desktop):**
- Structure: Icon + Label + Large Number + Trend Indicator
- Height: h-32
- Icons: 40px, colored background circles
- Number: text-3xl font-bold font-mono
- Trend: text-sm with up/down arrow and percentage

**Quick Stats Grid:**
- Today's Revenue, Transactions Count, Items Sold, Average Order Value
- This Week vs Last Week comparison

### Product Management
**Product Cards (grid):**
- Image: aspect-square, rounded-lg, 200px
- Info overlay on hover: Quick add to cart, Edit, View details
- Badge: Stock status (In Stock/Low Stock/Out of Stock)
- Price: Large, font-mono

**Product List View (table):**
- Columns: Image thumbnail, SKU, Name, Category, Price, Stock, Actions
- Row height: h-16
- Hover state: bg-surface
- Sticky header

### Sales Interface
**Cart Panel (right sidebar, w-96):**
- Fixed position
- Line items with quantity adjusters (+/-)
- Running subtotal
- Payment method selector
- Large "Complete Sale" button at bottom

**Product Grid for Selection:**
- Masonry or equal-height grid
- Large tap targets (min h-24)
- Search and category filters prominent
- Quick numeric keypad for quantity entry

### Forms & Inputs
**Input Fields:**
- Height: h-11
- Border: 2px solid border-color
- Focus: ring-2 ring-primary/50
- Labels: text-sm font-medium mb-2
- Dark mode: bg-surface with appropriate text color

**Buttons:**
- Primary: bg-primary text-white h-11 px-6 rounded-lg font-medium
- Secondary: border-2 border-primary text-primary
- Danger: bg-error text-white
- Ghost: hover:bg-surface
- Icon buttons: w-11 h-11 rounded-lg

### Data Display
**Tables:**
- Header: bg-surface text-secondary text-sm font-semibold uppercase tracking-wide
- Rows: border-b hover:bg-surface/50
- Pagination: bottom-right, shows range and total
- Sort indicators: arrows in headers

**Charts (for analytics):**
- Use Chart.js or Recharts
- Revenue over time: Line chart
- Category breakdown: Donut chart
- Top products: Horizontal bar chart
- Color scheme: Use primary color with opacity variations

### Modals & Overlays
**Modal Structure:**
- Backdrop: bg-black/50 backdrop-blur-sm
- Container: max-w-2xl rounded-xl bg-surface
- Header: p-6 border-b with close button
- Content: p-6
- Actions: p-6 border-t with right-aligned buttons

---

## Interactive Elements

**Hover States:**
- Cards: translate-y-[-2px] shadow-lg transition
- Buttons: brightness adjustment, subtle scale
- Links: text-primary underline-offset-4

**Loading States:**
- Skeleton screens for data tables
- Spinner for button actions
- Progress bars for multi-step processes

**Success Feedback:**
- Toast notifications: top-right, slide-in
- Green checkmark animations
- Brief highlight on updated values

---

## Page-Specific Layouts

### Login Page
- Centered card: max-w-md
- Business logo at top
- Replit Auth integration
- "Remember me" checkbox
- Minimal, professional aesthetic

### Main Dashboard
- Grid of metric cards (4 columns)
- Recent transactions table (8 rows)
- Top selling products (3-column grid)
- Low stock alerts sidebar widget

### Sales Page
- Left: Product grid with search/filters
- Right: Cart panel (sticky)
- Numeric keypad modal for quantity
- Quick customer lookup at top

### Product Management
- Tab navigation: All Products, Add New, Categories
- Grid/List view toggle
- Bulk actions toolbar
- Advanced filters collapsible panel

### Reports Page
- Date range selector: prominent at top
- Tab navigation: Revenue, Inventory, Customers
- Exportable charts
- Downloadable CSV buttons

---

## Accessibility & Dark Mode
- WCAG AA compliant contrast ratios
- Consistent dark mode across all inputs and surfaces
- Focus indicators: 2px ring in primary color
- Screen reader labels on icon-only buttons
- Keyboard navigation: Tab order, Enter to submit, Esc to close

---

## Images
No hero images needed - this is a dashboard application prioritizing density and functionality. Product images are user-uploaded and displayed in grid/table contexts at 200px square (grid) or 48px thumbnails (table).