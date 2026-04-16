# Calendar & To-Do App

A simple yet powerful calendar application with integrated to-do list and event management system.

## Features

- 📅 **Interactive Calendar** - Navigate through months with next/previous buttons
- ✅ **To-Do List** - Add, complete, and delete tasks for any date
- 📌 **Events** - Create events linked to specific dates, viewable across the entire calendar
- 💾 **Local Storage** - All data persists in your browser automatically
- 🎨 **Dark Theme** - Beautiful dark UI with blue accent colors
- 📱 **Responsive** - Works on desktop and tablet devices

## How to Use

### To-Do List
1. Click on any date to select it
2. Type a task in the "Add a task…" field and click Add
3. Check the checkbox to mark tasks complete
4. Delete tasks with the Delete button
5. Click "Clear completed" to remove all finished tasks

### Events
1. Select a date and type an event in the "Add an event…" field
2. Events display across the entire calendar (not just the current month)
3. Each event shows which date it's linked to
4. Blue indicator dots on calendar tiles show event count for that day
5. Delete events individually with the Delete button

### Navigation
- Use the **◀ ▶** buttons to navigate between months
- Click **Today** to jump to the current date
- Click any date to select it (selected dates are highlighted)

## Data Storage

All your tasks and events are automatically saved to your browser's local storage:
- **Calendar Tasks**: Stored separately for each date
- **Events**: Stored across all dates with their linked date displayed
- **Automatic Sync**: Changes are saved immediately

## Architecture

- **app.js** - Main application logic and event handling
- **index.html** - Semantic HTML structure
- **styles.css** - Complete styling with CSS Grid layout

## Browser Support

Works on all modern browsers that support:
- ES6 JavaScript
- CSS Grid
- Local Storage
- Cryptographic UUID generation

## License

Free to use and modify.
