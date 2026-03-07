# NOVA - Intelligent Traffic Management & Ambulance Dashboard

NOVA is a comprehensive system designed to revolutionize urban traffic management and emergency vehicle routing. It features a realistic 3D traffic simulation, real-time dashboard analytics, machine learning integration for traffic analysis, and a dedicated emergency mode for rapid ambulance deployment.

## Key Features

- **Traffic Simulation World**: A fully interactive 3D traffic simulation built with Three.js, featuring a 3x3 intersection grid, dynamic road networks with lane management, and a robust traffic signal system.
- **Ambulance Routing & Dashboard**: A dedicated dashboard for ambulance routing with live ETA, "Green Corridor" visualization, and dynamic mission status indicators.
- **Interactive Map Integrations**: Utilizes Leaflet and React-Leaflet for 2D map views and dynamic routing.
- **System States Architecture**: Robust backend mode manager supporting different states: `AI_MODE`, `EMERGENCY_MODE`, and `MANUAL_OVERRIDE_MODE`.
- **Machine Learning Integration**: A dedicated ML service using YOLOv8 for intelligent traffic detection and analysis.
- **Real-Time Communication**: Seamless real-time data flow between the frontend dashboard, backend services, and the simulation engine using Socket.IO.

## Project Structure

NOVA is divided into three primary services:

### 1. Frontend (`/frontend`)
The user interface and 3D simulation environment.
- **Tech Stack**: React 19, Vite, Tailwind CSS, Three.js, React-Leaflet, Recharts, Socket.IO Client.
- **Highlights**: Features the City View (3D simulation), settings dashboard, live ambulance tracking, and a responsive UI.

### 2. Backend (`/backend`)
The core server handling business logic, user authentication, and simulation state.
- **Tech Stack**: Node.js, Express, MongoDB (Mongoose), Socket.IO, JWT.
- **Highlights**: Manages the `ModeManager` service, coordinates simulation data, processes routing requests, and serves as the intermediary for all subsystems.

### 3. ML Service (`/ml-service`)
The machine learning component responsible for analyzing traffic camera feeds.
- **Tech Stack**: Python, YOLOv8.
- **Highlights**: Implements object detection to inform the AI about traffic density and vehicle presence, acting dynamically during `AI_MODE`.

## Prerequisites

To run the NOVA system locally, make sure you have the following installed:
- Node.js (v18 or higher recommended)
- Python (v3.8 or higher)
- MongoDB

## Getting Started

### 1. Clone the repository
```bash
git clone <repository-url>
cd NOVA
```

### 2. Setting up the Backend
```bash
cd backend
npm install
# Create a .env file based on environment requirements (e.g., MongoDB URI, JWT Secret)
npm run dev
```

### 3. Setting up the Frontend
```bash
cd frontend
npm install
npm run dev
```

### 4. Setting up the ML Service
```bash
cd ml-service
pip install -r requirements.txt
python app.py
```

## Contributing
Contributors are welcome to help enhance the simulation, refine algorithms, or add new UI capabilities to the dashboard.

## License
[ISC License](LICENSE)
