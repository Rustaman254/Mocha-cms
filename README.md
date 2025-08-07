# Mocha CMS - React Content Manager

A modern, React-based content management system built with shadcn/ui components and styled to match the Mocha website theme.

## Features

- 🎨 **Modern UI**: Built with shadcn/ui components and Tailwind CSS
- 🎯 **Dynamic Form Rendering**: Automatically generates forms based on JSON structure
- 🖼️ **Image Upload**: Cloudinary integration for seamless image management
- 📱 **Responsive Design**: Works perfectly on desktop and mobile devices
- 🎪 **Type Safety**: Full TypeScript support
- 🔄 **Real-time Updates**: Instant content updates as you type
- 💾 **Save & Export**: Save to Cloudinary or download JSON files

## Getting Started

### Prerequisites

- Node.js (v18 or higher)
- npm or yarn

### Installation

1. Navigate to the cms-react directory:
```bash
cd cms/cms-react
```

2. Install dependencies:
```bash
npm install
```

3. Start the development server:
```bash
npm run dev
```

4. Open your browser and visit `http://localhost:5173`

## Configuration

### Cloudinary Setup

To enable image uploads, you'll need to configure Cloudinary:

1. Create a free account at [Cloudinary](https://cloudinary.com)
2. Get your Cloud Name, API Key, and API Secret from your dashboard
3. Click the settings icon in the CMS to configure these credentials
4. **Security Note**: For production, consider using upload presets with unsigned uploads

### Content Structure

The CMS loads content from `/public/content.json`. This file contains all the website content structured as nested objects. The CMS automatically:

- Detects field types (text, textarea, boolean, arrays, objects, images)
- Renders appropriate form controls
- Handles nested objects and arrays
- Provides image upload for fields containing image URLs

## Component Architecture

### Core Components

- **CMSLayout**: Main layout with sidebar navigation and content area
- **CMSSidebar**: Navigation sidebar showing all content sections
- **CMSContent**: Main content area that renders dynamic forms
- **DynamicFormField**: Smart field renderer that detects data types
- **ImageUpload**: Drag-and-drop image upload with Cloudinary integration
- **ArrayField**: Handles arrays with add/remove functionality
- **ObjectField**: Collapsible nested object renderer

### UI Components

Built with shadcn/ui components:
- Button, Input, Textarea, Label
- Card, CardHeader, CardContent
- Switch for boolean values
- Toast notifications

## Theming

The CMS uses the same color scheme as the main Mocha website:

- **Coffee**: Primary brown colors (#7D5F45, etc.)
- **Cream**: Light background colors (#FFFCF7, etc.)
- **Brown**: Text and accent colors

## Development

### Available Scripts

- `npm run dev`: Start development server
- `npm run build`: Build for production
- `npm run preview`: Preview production build
- `npm run lint`: Run ESLint

### Adding New Features

1. **New Field Types**: Extend `DynamicFormField` component
2. **Custom Validation**: Add validation logic to field components
3. **New Integrations**: Extend the store for additional services

## Deployment

1. Build the application:
```bash
npm run build
```

2. Deploy the `dist` folder to your hosting service

3. Ensure `content.json` is accessible from your domain root

## Troubleshooting

### Common Issues

1. **Images not loading**: Check Cloudinary configuration
2. **Content not saving**: Verify API credentials
3. **TypeScript errors**: Ensure all dependencies are installed

### Support

For issues related to:
- Cloudinary: Check their [documentation](https://cloudinary.com/documentation)
- Tailwind CSS: Visit [Tailwind docs](https://tailwindcss.com/docs)
- React: See [React documentation](https://react.dev)

## Contributing

1. Fork the repository
2. Create a feature branch
3. Make your changes
4. Test thoroughly
5. Submit a pull request

---

Built with ❤️ for the Mocha project!
