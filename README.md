# Stratosphere DoO Integration Demo

A presales demonstration of how airlines can integrate their existing Day-of-Operations systems into the Stratosphere data layer for unified operations management. This simulation showcases the power of API-driven integration, real-time data unification, and cognitive load reduction through intelligent automation.

## 🎯 Integration Demo Purpose

This application demonstrates how Stratosphere's integration capabilities can transform fragmented airline operations by:

- **System Unification**: Connect existing FIDS, crew management, maintenance, and weather systems through our unified API layer
- **Real-time Integration**: Live data streaming from multiple sources into a single, coherent operational view
- **Extensible Architecture**: Easy integration with your existing tools via our comprehensive API ecosystem
- **Cognitive Load Reduction**: Transform complex multi-system workflows into simple conversational interfaces
- **Simulation Environment**: All data is simulated for demonstration purposes - no operational systems connected

## 🏗️ Architecture

### Technology Stack
- **Next.js 15** with App Router and TypeScript
- **TailwindCSS** for styling
- **shadcn/ui** for consistent UI components
- **Zustand** for state management
- **Recharts** for data visualization
- **clsx** for conditional styling
- **Prettier + ESLint** for code quality

### Key Features
- 📊 **System Overview**: Real-time metrics and performance monitoring
- 🚨 **Alert Management**: Centralized alert handling and acknowledgment
- 📈 **Performance Metrics**: Detailed charts and trending analysis
- 💬 **AI Assistant**: Conversational interface for operations tasks

## 🚀 Getting Started

### Prerequisites
- Node.js 20+ (recommended: use nvm)
- npm or yarn

### Installation

1. **Load Node.js 20 environment**:
   ```bash
   export NVM_DIR="$HOME/.nvm" && [ -s "$NVM_DIR/nvm.sh" ] && \. "$NVM_DIR/nvm.sh" && nvm use 20
   ```

2. **Install dependencies**:
   ```bash
   npm install
   ```

3. **Run the development server**:
   ```bash
   npm run dev
   ```

4. **Open your browser**:
   Navigate to [http://localhost:3000](http://localhost:3000)

## 🧠 Cognitive Load Reduction Principles

### 1. Conversational Interface
Instead of navigating through multiple screens and forms, users interact with a single AI assistant that understands context and can:
- Answer questions about system status
- Provide explanations for alerts
- Suggest actions based on current conditions
- Maintain conversation history

### 2. Progressive Disclosure
Information is revealed in layers:
- **Overview**: High-level system health at a glance
- **Details**: Click through to specific metrics or alerts
- **Context**: AI assistant provides relevant information based on current view

### 3. Context Persistence
- Application state persists across navigation
- Chat history maintains conversation context
- User preferences and view states are remembered
- Real-time updates don't disrupt user workflow

### 4. Visual Hierarchy
- Critical information (alerts, errors) prominently displayed
- Color coding for quick status recognition
- Consistent iconography and typography
- Responsive design for different screen sizes

## 🎮 Demo Features

### Simulated Data
All data in this demo is generated locally:
- **System Metrics**: CPU, Memory, Disk, Network usage
- **Alerts**: Various types of system alerts with timestamps
- **Time Series**: 24-hour performance trends
- **AI Responses**: Context-aware responses to user queries

### Interactive Elements
- **Generate Test Alerts**: Create sample alerts to test the system
- **Acknowledge Alerts**: Mark alerts as resolved
- **Chat Interface**: Ask questions about system status
- **Navigation**: Switch between different views seamlessly

## 📁 Project Structure

```
src/
├── app/                 # Next.js App Router pages
├── components/          # React components
│   ├── ui/             # shadcn/ui components
│   ├── ConversationInterface.tsx
│   ├── MetricsDashboard.tsx
│   ├── AlertsPanel.tsx
│   ├── Sidebar.tsx
│   └── Layout.tsx
├── stores/             # Zustand state management
│   └── useAppStore.ts
└── lib/               # Utility functions
    └── utils.ts
```

## 🛠️ Development

### Code Quality
- **ESLint**: Configured with Next.js and Prettier rules
- **Prettier**: Consistent code formatting
- **TypeScript**: Full type safety

### Scripts
```bash
npm run dev          # Start development server
npm run build        # Build for production
npm run start        # Start production server
npm run lint         # Run ESLint
npm run lint:fix     # Fix ESLint issues
```

## 🎨 UI Components

Built with shadcn/ui for consistency and accessibility:
- **Button**: Various variants and sizes
- **Card**: Content containers with headers
- **Badge**: Status indicators and labels
- **Input/Textarea**: Form inputs
- **Select**: Dropdown selections
- **Avatar**: User representation

## 📊 Data Visualization

Using Recharts for interactive charts:
- **Area Charts**: Time series performance data
- **Pie Charts**: Alert distribution
- **Real-time Updates**: Simulated live data updates

## 🔮 Future Enhancements

This demo could be extended with:
- Real API integrations
- WebSocket connections for live updates
- Advanced AI capabilities
- Multi-user collaboration
- Custom dashboard configurations
- Alert routing and escalation

## 📝 License

This is a demo project created for educational purposes. Feel free to use and modify as needed.

---

**Note**: This is a simulation for demonstration purposes. No real systems or data are connected.
