# تصميم لوحة تحكم إدارة المحادثات - Design Guidelines

## Design Approach
**Customized Design System** - CRM dashboard inspired by modern messaging platforms with full Arabic RTL support. Focus on clarity, efficiency, and seamless conversation management across multiple platforms.

## Typography System
**Primary Font**: Cairo (via Google Fonts CDN)
- Headers: Cairo Bold, sizes 32px, 24px, 20px
- Body Text: Cairo Regular, 16px for content, 14px for metadata
- Small Text: Cairo Regular, 12px for timestamps and labels
- All text must support Arabic characters and RTL reading direction

**Hierarchy**:
- Page titles: text-3xl font-bold
- Section headers: text-xl font-semibold
- Card titles: text-lg font-medium
- Body content: text-base
- Metadata: text-sm text-gray-600

## Color Palette
**Primary Colors**:
- Action Red: #E53935 (primary buttons, alerts, active states)
- Info Blue: #1976D2 (headers, links, secondary actions)
- Background Gray: #F5F5F5 (main background)
- White: #FFFFFF (cards, conversation area)

**Status Indicators**:
- WhatsApp: #25D366
- Telegram: #0088cc
- Instagram: #E4405F
- Active/Online: #4CAF50
- Inactive: #9E9E9E

**Neutrals**:
- Text Primary: #212121
- Text Secondary: #757575
- Borders: #E0E0E0
- Hover States: #FAFAFA

## Layout System
**RTL-First Grid**: All layouts must use `dir="rtl"` and Tailwind's RTL utilities

**Spacing Scale**: Use consistent Tailwind units
- Component padding: p-4, p-6
- Section margins: mb-4, mb-6, mb-8
- Card spacing: space-y-4
- Grid gaps: gap-4, gap-6

**Main Layout Structure**:
```
[Sidebar: w-64] | [Main Content: flex-1]
                  |  [Top Bar: h-16]
                  |  [Stats Section: grid-cols-4]
                  |  [Content Area: grid-cols-2]
                  |     [Conversations List] | [Chat View]
```

## Component Library

### Sidebar Navigation
- Width: 256px (w-64)
- Background: White with subtle shadow
- Menu items: py-3 px-4 with hover states
- Active item: Red (#E53935) background with white text
- Icons: Use Heroicons (24px) aligned to the right
- Logo area: h-16 with border-bottom

### Top Statistics Bar
- 4-column grid (grid-cols-4 gap-4)
- Each stat card: p-6, rounded-lg, bg-white, shadow-sm
- Icon: 40px, colored by metric type
- Number: text-3xl font-bold
- Label: text-sm text-gray-600

### Platform Tabs
- Horizontal tabs with icons
- Active tab: Red underline (border-b-2 border-red-600)
- Tab padding: px-6 py-3
- Icons: 20px platform logos
- Hover: background transition

### Conversation List
- Scrollable container with max-height
- Each item: p-4, border-b, hover:bg-gray-50
- Layout: Right (avatar + platform badge) | Center (name, message preview) | Left (timestamp, unread badge)
- Avatar: w-12 h-12 rounded-full
- Platform badge: Absolute positioned, 16px icon
- Unread badge: Red circle with white number
- Active conversation: Blue border-right (border-r-4)

### Chat View Panel
- Header: Customer name, status, platform icon (h-16, border-b)
- Messages area: Flex-col, overflow-y-auto
- Incoming messages: Right-aligned, bg-gray-100, rounded corners
- Outgoing messages: Left-aligned, bg-blue-50, rounded corners
- Message bubbles: max-w-md, p-3, mb-2
- Timestamps: text-xs text-gray-500 below each message
- Input area: Fixed bottom, border-top, p-4
- Send button: Red background, rounded, px-6 py-2

### Search & Filters
- Search input: w-full, rounded-lg, border, pr-10 (icon positioned right)
- Filter dropdowns: Minimal style, border-radius-md
- Clear button: Red text, small size

### Status Badges
- Online: Green dot (w-3 h-3)
- Platform indicators: Colored icons (16px)
- Unread count: Red badge, rounded-full, px-2, text-xs

## RTL Specific Implementations
- Use `ms-` (margin-start) instead of `ml-`
- Use `me-` (margin-end) instead of `mr-`
- Use `ps-` (padding-start) instead of `pl-`
- Use `pe-` (padding-end) instead of `pr-`
- Icons align to the right in menus
- Text alignment: text-right by default
- Flex direction: Use `flex-row-reverse` where needed
- Conversation bubbles: Incoming from right, outgoing from left

## Responsive Breakpoints
- Desktop (lg:): Full sidebar visible, 2-column layout
- Tablet (md:): Collapsible sidebar, single column conversation view
- Mobile (base): Hidden sidebar with hamburger menu, stacked layout, full-width chat view

## Interactive States
- Buttons: Red background (#E53935), white text, rounded-md, hover:brightness-110
- Links: Blue (#1976D2), underline on hover
- Cards: shadow-sm, hover:shadow-md transition
- Input focus: Blue border, ring-2 ring-blue-200
- Disabled: opacity-50, cursor-not-allowed

## Animations
Use sparingly for polish:
- Sidebar toggle: transition-transform duration-300
- Message send: fade-in-up animation
- Notification badges: pulse animation
- Hover states: transition-all duration-200

## Accessibility
- All interactive elements have min-height of 44px
- Proper ARIA labels in Arabic
- Keyboard navigation support
- Color contrast ratio minimum 4.5:1
- Focus indicators on all interactive elements

## Icons
**Library**: Heroicons via CDN
- Navigation icons: 24px outline style
- Platform logos: 20px (WhatsApp, Telegram, Instagram custom SVGs)
- Action icons: 20px outline
- Status indicators: 16px

This design creates a professional, Arabic-first CRM dashboard optimized for managing multi-platform conversations with clarity and efficiency.