# Spirits Collection Tracker

An elegant web application for tracking and managing your spirits collection. Built with Next.js, TypeScript, and Tailwind CSS.

## Features

- **Complete Bottle Management**: Add, edit, and delete bottles from your collection
- **Detailed Information**: Track name, distillery, purchase date, retail price, proof, and photos
- **Image Upload**: Drag-and-drop image upload with automatic resizing and compression
- **Search & Filter**: Quickly find bottles by name or distillery
- **Flexible Sorting**: Sort by name, date, price, or proof
- **Persistent Storage**: All data stored locally in your browser using localStorage
- **Responsive Design**: Beautiful interface that works on desktop, tablet, and mobile

## Tech Stack

- **Framework**: Next.js 14 with App Router
- **Language**: TypeScript
- **Styling**: Tailwind CSS
- **Storage**: Browser localStorage with Base64 image encoding
- **ID Generation**: UUID v4

## Getting Started

### Prerequisites

- Node.js 18+ and npm

### Installation

1. Clone the repository:
```bash
git clone https://github.com/yourusername/spirits-tracker.git
cd spirits-tracker
```

2. Install dependencies:
```bash
npm install
```

3. Run the development server:
```bash
npm run dev
```

4. Open [http://localhost:3000](http://localhost:3000) in your browser

## Project Structure

```
spirits-tracker/
├── app/
│   ├── layout.tsx          # Root layout with metadata
│   ├── page.tsx            # Main page with bottle grid
│   └── globals.css         # Global styles
├── components/
│   ├── BottleCard.tsx      # Individual bottle display card
│   ├── BottleForm.tsx      # Add/Edit form modal
│   └── ImageUpload.tsx     # Image upload component
├── lib/
│   ├── storage.ts          # localStorage utilities
│   └── types.ts            # TypeScript interfaces
└── package.json
```

## Usage

1. **Add a Bottle**: Click the "Add Bottle" button and fill in the details
2. **Upload Image**: Drag and drop or click to upload a bottle photo
3. **Edit**: Click "Edit" on any bottle card to modify details
4. **Delete**: Click "Delete" and confirm to remove a bottle
5. **Search**: Use the search bar to filter by name or distillery
6. **Sort**: Select a sort option from the dropdown menu

## Data Storage

All data is stored locally in your browser's localStorage. This means:
- Data persists across browser sessions
- Data is unique to each browser/device
- Clearing browser data will delete your collection
- No account or internet connection required

## Build for Production

```bash
npm run build
npm start
```

## Deploy

This app can be easily deployed to:
- **Vercel** (recommended for Next.js)
- **Netlify**
- Any static hosting service

## Future Enhancements

- Cloud storage integration for multi-device sync
- Export/import functionality
- Dark mode
- Statistics dashboard
- Tasting notes and ratings

## License

MIT

## Author

Created with Next.js and Claude Code
