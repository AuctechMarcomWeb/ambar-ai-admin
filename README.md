# TFMS React Application

This is a React conversion of the TFMS (Tenant Facility Management System) HTML project. The application has been converted into a modern, component-based React structure for better maintainability and debugging.

## Project Structure

```
react-project/
├── public/
│   ├── index.html          # Main HTML template
│   └── ...                 # Other static assets
├── src/
│   ├── components/         # Reusable UI components
│   │   ├── Sidebar.js      # Navigation sidebar
│   │   ├── Header.js       # Top header with clock
│   │   ├── StatCard.js     # Dashboard statistic cards
│   │   └── ChartComponent.js # Chart visualization
│   ├── pages/             # Page components
│   │   ├── Dashboard.js    # Main dashboard
│   │   ├── Partners.js     # Partner management
│   │   ├── Tenants.js      # Tenant management
│   │   ├── NewContract.js  # New contract creation
│   │   └── ...            # Other pages
│   ├── styles/
│   │   └── index.css      # All CSS styles
│   ├── utils/             # Utility functions
│   ├── App.js             # Main App component with routing
│   └── index.js           # Application entry point
├── package.json           # Dependencies and scripts
└── README.md             # This file
```

## Features

1. **Component-Based Architecture**: Each UI element is a separate component for easy debugging and maintenance
2. **Responsive Design**: Works on desktop, tablet, and mobile devices
3. **Modern React Features**: Uses React hooks, functional components, and React Router
4. **External Libraries**:
   - Bootstrap 5 for styling
   - Chart.js for data visualization
   - React Router for navigation
   - jsPDF, html2canvas, xlsx for export functionality
   - Font Awesome for icons

## Installation

### Prerequisites
- Node.js (v14 or higher)
- npm or yarn

### Steps

1. **Navigate to the project directory**:
   ```bash
   cd "g:\Sanjay Kumar\python project\TFMS Software\TFMS Software\react-project"
   ```

2. **Install dependencies**:
   ```bash
   npm install
   ```
   or
   ```bash
   yarn install
   ```

3. **Start the development server**:
   ```bash
   npm start
   ```
   or
   ```bash
   yarn start
   ```

4. **Open your browser and visit**:
   ```
   http://localhost:3000
   ```

## Key Components Created

### 1. **Sidebar Component** (`src/components/Sidebar.js`)
- Navigation menu with all sections
- Dynamic active state highlighting
- Responsive collapsible design

### 2. **Header Component** (`src/components/Header.js`)
- Real-time clock display
- Page title based on current route
- Theme toggle button
- User avatar

### 3. **Dashboard Page** (`src/pages/Dashboard.js`)
- Welcome banner with date
- Statistics cards with live data
- Charts for occupancy and revenue
- Recent activities table

### 4. **Partners Page** (`src/pages/Partners.js`)
- Partner management interface
- Search and filter functionality
- Export options (Excel, PDF, Print)
- Status badges

### 5. **Tenants Page** (`src/pages/Tenants.js`)
- Tenant management with statistics
- Advanced filtering
- Status management
- Quick actions

### 6. **New Contract Page** (`src/pages/NewContract.js`)
- Contract creation form
- Real-time summary preview
- Form validation
- Quick action buttons

## Benefits of React Conversion

1. **Better Code Organization**: Each component in a separate file
2. **Easy Debugging**: Smaller, focused files make debugging easier
3. **Reusability**: Components can be reused across pages
4. **State Management**: Built-in React state management
5. **Routing**: Clean URL-based navigation
6. **Performance**: React's virtual DOM for efficient updates
7. **Scalability**: Easy to add new features and pages

## Development Notes

- All CSS from the original HTML has been extracted to `src/styles/index.css`
- The original HTML structure has been preserved in React components
- External CDN dependencies are now managed through npm packages
- JavaScript functionality from the original file has been converted to React hooks
- The application is ready for further enhancement with backend API integration

## Next Steps

1. **Add Backend Integration**: Connect to API endpoints for real data
2. **Implement Authentication**: Add login and user management
3. **Add Form Validation**: Enhanced form validation with error handling
4. **Add Redux/Context**: For global state management
5. **Add Unit Tests**: Jest and React Testing Library
6. **Add TypeScript**: For type safety

## Available Scripts

- `npm start` - Runs the app in development mode
- `npm test` - Launches the test runner
- `npm run build` - Builds the app for production
- `npm run eject` - Ejects from Create React App

## Troubleshooting

If you encounter any issues:

1. **Clear node_modules and reinstall**:
   ```bash
   rm -rf node_modules package-lock.json
   npm install
   ```

2. **Check Node.js version**:
   ```bash
   node --version
   ```
   Ensure it's v14 or higher.

3. **Port already in use**:
   If port 3000 is busy, you can specify a different port:
   ```bash
   PORT=3001 npm start
   ```

## License

This project is part of TFMS (Tenant Facility Management System) conversion.