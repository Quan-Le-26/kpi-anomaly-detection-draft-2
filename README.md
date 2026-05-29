# KPI Anomaly Detection - IBM Z AIOps Unite

A fully functional prototype for configuring and managing KPI anomaly detection in IBM Z AIOps Unite. This application enables administrators to configure which KPIs participate in anomaly detection and define resource scope patterns.

Original Figma design: https://www.figma.com/design/qfq0jcvw1psTtYxJATUvlr/Quan-s-draft---KPI-Anomaly-Detection

## 🚀 Live Demo

**[View Live Prototype](https://YOUR_USERNAME.github.io/kpi-anomaly-detection/)**

*(Replace YOUR_USERNAME with your GitHub username after deployment)*

## ✨ Features

- **KPI Configuration Management**: Enable/disable KPIs for anomaly detection
- **Resource Scope Patterns**: Define wildcard patterns (*, %, ?) to filter resources
- **Interactive Data Table**: Search, filter, and batch edit KPIs
- **Side Panel Configuration**: Advanced filtering with resource type selection
- **Edit Modal**: Configure individual KPI scope patterns with real-time resource matching
- **Batch Actions**: Select multiple KPIs for bulk operations
- **Status Indicators**: Visual indicators for enabled/disabled KPIs with default tags
- **Carbon Design System**: Professional IBM design language with accessibility

## 🛠️ Technology Stack

- **React 18** with TypeScript
- **Carbon Design System** - IBM's design system
- **Vite** - Fast build tool
- **Tailwind CSS** - Utility-first CSS framework

## 📦 Installation

```bash
npm install
```

## 🏃 Running Locally

```bash
npm run dev
```

The app will be available at `http://localhost:5173/kpi-anomaly-detection/`

## 🌐 Deployment

See [DEPLOYMENT.md](DEPLOYMENT.md) for detailed instructions on deploying to GitHub Pages.

Quick deploy:
```bash
npm run deploy
```

## 📁 Project Structure

```
├── src/
│   ├── app/
│   │   ├── App.tsx              # Main application component
│   │   └── components/          # Reusable UI components
│   ├── imports/                 # Figma design imports
│   ├── styles/                  # Global styles
│   └── main.tsx                 # Application entry point
├── vite.config.ts               # Vite configuration
├── package.json                 # Dependencies and scripts
└── DEPLOYMENT.md                # Deployment guide
```

## 🎨 Key Components

### Main Features
- **Configuration Page**: Multi-tab interface for system configuration
- **KPI Management**: Dedicated section for KPI anomaly detection
- **Data Table**: Sortable, searchable table with batch operations
- **Configure KPIs Panel**: Slide-in panel with advanced filtering
- **Edit KPI Modal**: Individual KPI configuration with scope patterns

### User Interactions
- Search KPIs by name, description, or resource type
- Filter by status (All, Enabled, Disabled)
- Select multiple KPIs for batch disable operations
- Configure resource scope patterns with wildcard support
- Real-time resource matching estimates
- Warning notifications for performance impacts

## 📝 License

This project is a prototype for demonstration purposes.

## 🤝 Contributing

This is a prototype project. For production use, please ensure proper testing and security reviews.