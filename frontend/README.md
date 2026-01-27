# Multi-POS Frontend

Multi-Tenant Point of Sale System Frontend

## Features

- Multi-tenant architecture support
- Two-column homepage design
- Responsive layout with CSS3
- Login form with tenant ID
- Modern UI/UX design

## Getting Started

### Prerequisites

- Node.js (v14 or higher)
- npm or yarn

### Installation

1. Install dependencies:
```bash
npm install
```

2. Start the development server:
```bash
npm start
```

3. Open [http://localhost:3000](http://localhost:3000) to view it in the browser.

### Project Structure

```
frontend/
├── public/
│   └── index.html
├── src/
│   ├── components/
│   │   └── Homepage.tsx
│   ├── styles/
│   │   └── main.css
│   ├── App.tsx
│   └── index.tsx
├── package.json
├── tsconfig.json
└── README.md
```

### Features Implemented

- ✅ Two-column homepage layout
- ✅ Left side: POS logo and description
- ✅ Right side: Login form with tenant ID
- ✅ External CSS3 stylesheet for all styling
- ✅ Responsive design
- ✅ Form validation
- ✅ TypeScript support
- ✅ Modern gradient design

### Login Form Fields

- Tenant ID (required)
- Email Address (required)
- Password (required, min 6 characters)

### Design Features

- Modern gradient backgrounds
- Smooth animations and transitions
- Hover effects
- Mobile responsive design
- Clean, professional UI
- Feature highlights on left side

## Technology Stack

- React 18
- TypeScript
- CSS3 (no external CSS frameworks)
- React Router (for future routing)
- Axios (for API calls)

## Future Development

- Dashboard implementation
- Multi-channel store management
- Product and inventory management
- Reporting and analytics
- User role management
- Online storefront
