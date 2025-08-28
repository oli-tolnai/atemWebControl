# ATEM Web Control

A comprehensive, production-ready web-based control interface for Blackmagic ATEM video switchers. This application provides a modern, responsive alternative to the official ATEM Software Control that runs in any web browser.

## Features

### Supported ATEM Models
- ATEM Mini Series (Mini, Mini Pro, Mini Pro ISO, Mini Extreme)
- ATEM Studio Series (4M/E Broadcast Studio 4K, 2M/E Broadcast Panel, etc.)
- ATEM Production Studio Series
- Any ATEM device with Ethernet connectivity

### Core Functionality
- **Multi-Device Support**: Connect and control multiple ATEM switchers simultaneously
- **Real-time Control**: Live synchronization with ATEM state via WebSocket
- **Responsive Design**: Works on desktop, tablet, and mobile devices
- **Production Ready**: Built with TypeScript, Docker, and modern web technologies

### Control Features

#### Switcher Control
- Program and Preview input selection
- Cut, Auto, and Fade to Black transitions
- Transition style selection (Mix, Dip, Wipe, DVE)
- Visual feedback with red/green button states

#### Audio Mixer
- Individual input volume faders
- Mute, Solo, and AFV (Audio Follow Video) controls
- Real-time audio level monitoring
- Vertical fader interface similar to hardware mixers

#### Media Pool
- Upload images to ATEM media slots
- Thumbnail preview of stored media
- Clear individual media slots
- Drag-and-drop file upload support

#### Macros
- List and execute ATEM macros
- Real-time macro status updates
- Stop running macros
- Visual indication of active macros

#### Settings & Device Management
- Add/remove ATEM devices by IP address
- Switch between multiple connected ATEMs
- Real-time connection status monitoring
- Device configuration management

## Architecture

### Backend (Node.js + Express)
- **Framework**: Express.js with TypeScript
- **ATEM Communication**: Official `atem-connection` library
- **Real-time Updates**: Socket.IO for WebSocket communication
- **API**: RESTful endpoints for device management and control
- **File Upload**: Multer for media uploads
- **Logging**: Winston for structured logging

### Frontend (React + TypeScript)
- **Framework**: React 18 with TypeScript
- **Styling**: TailwindCSS with custom ATEM-themed components
- **UI Components**: shadcn/ui for consistent design system
- **Animations**: Framer Motion for smooth transitions
- **Real-time**: Socket.IO client for live updates
- **Build Tool**: Vite for fast development and optimized builds

## Installation & Setup

### Option 1: Docker Compose (Recommended)

1. **Clone the repository**:
   ```bash
   git clone <repository-url>
   cd atemSoftContWeb
   ```

2. **Configure environment** (optional):
   ```bash
   # Edit backend/.env to set default ATEM devices
   # Example: DEFAULT_ATEM_IPS=192.168.1.100,192.168.1.101
   ```

3. **Start the application**:
   ```bash
   docker-compose up -d
   ```

4. **Access the application**:
   - Frontend: http://localhost:3000
   - Backend API: http://localhost:3001

### Option 2: Manual Installation

#### Backend Setup
```bash
cd backend
npm install
cp .env.example .env
# Edit .env with your configuration
npm run dev
```

#### Frontend Setup
```bash
cd frontend
npm install
npm run dev
```

## Configuration

### Environment Variables

#### Backend (.env)
```env
# Server Configuration
PORT=3001
NODE_ENV=development
LOG_LEVEL=info

# Frontend URL for CORS
FRONTEND_URL=http://localhost:3000

# Default ATEM devices (comma-separated IPs)
DEFAULT_ATEM_IPS=192.168.1.100,192.168.1.101

# File upload limits
MAX_FILE_SIZE=50mb
```

### Network Requirements
- **ATEM Devices**: Must be accessible via TCP/IP on port 9910 (default)
- **Firewall**: Ensure ports 3000 (frontend) and 3001 (backend) are accessible
- **Network**: ATEM devices and server should be on the same network or routable

## Usage Guide

### Initial Setup

1. **Start the application** using Docker Compose or manual installation
2. **Open your browser** and navigate to http://localhost:3000
3. **Go to Settings tab** to add your first ATEM device
4. **Add ATEM Device**:
   - Device ID: Unique identifier (e.g., "atem-studio-1")
   - Display Name: Human-readable name (e.g., "ATEM Studio 4K")
   - IP Address: ATEM device IP (e.g., "192.168.1.100")
   - Port: Usually 9910 (default)

### Switcher Control

1. **Program Row (Red)**: Currently live output
2. **Preview Row (Green)**: Next source to go live
3. **Transition Buttons**:
   - **CUT**: Instant switch from preview to program
   - **AUTO**: Smooth transition using selected style
   - **FADE TO BLACK**: Fade output to black

### Audio Mixing

1. **Volume Faders**: Drag vertically to adjust input levels
2. **Mix Buttons**:
   - **ON**: Audio is always in the mix
   - **AFV**: Audio follows video (on when video input is live)
   - **OFF**: Audio is muted

### Media Management

1. **Upload**: Select image file, name it, choose slot number
2. **Clear**: Remove media from specific slots
3. **Supported Formats**: JPEG, PNG, BMP, TIFF

### Macros

1. **Run Macro**: Click to execute pre-recorded macro sequences
2. **Stop**: Halt currently running macro
3. **Note**: Macros must be created on the ATEM device first

## API Documentation

### REST Endpoints

#### Devices
- `GET /api/devices` - List all ATEM devices
- `POST /api/devices` - Add new ATEM device
- `DELETE /api/devices/:id` - Remove ATEM device
- `PUT /api/devices/:id/activate` - Set active device

#### Switcher Control
- `POST /api/switcher/program/:input` - Change program input
- `POST /api/switcher/preview/:input` - Change preview input
- `POST /api/switcher/cut` - Execute cut transition
- `POST /api/switcher/auto` - Execute auto transition
- `POST /api/switcher/fade-to-black` - Fade to black

#### Audio
- `POST /api/audio/input/:input/gain` - Set audio gain
- `POST /api/audio/input/:input/mix-option` - Set mix option

#### Media
- `POST /api/media/upload/:slot` - Upload media to slot
- `DELETE /api/media/slot/:slot` - Clear media slot

#### Macros
- `POST /api/macros/run/:index` - Run macro
- `POST /api/macros/stop` - Stop current macro

### WebSocket Events

#### Client → Server
- `switcher:program` - Change program input
- `switcher:preview` - Change preview input
- `switcher:cut` - Execute cut
- `audio:gain` - Change audio gain
- `macro:run` - Run macro

#### Server → Client
- `initialState` - Initial application state
- `stateChanged` - ATEM state updates
- `deviceConnected` - Device connection status
- `command:success` - Command executed successfully
- `command:error` - Command execution error

## Development

### Backend Development
```bash
cd backend
npm run dev    # Start with nodemon
npm test       # Run tests
npm run lint   # Lint code
```

### Frontend Development
```bash
cd frontend
npm run dev    # Start Vite dev server
npm run build  # Build for production
npm run lint   # Lint code
```

### Building Docker Images
```bash
# Build both services
docker-compose build

# Build individual services
docker build -t atem-backend ./backend
docker build -t atem-frontend ./frontend
```

## Troubleshooting

### Common Issues

#### Cannot Connect to ATEM
- Verify ATEM IP address and network connectivity
- Check that ATEM Ethernet port is configured
- Ensure port 9910 is not blocked by firewall
- Try connecting with official ATEM Software Control first

#### WebSocket Connection Failed
- Check that backend is running on port 3001
- Verify frontend can reach backend
- Check browser console for error messages

#### Media Upload Failed
- Ensure image file is under 50MB
- Check supported formats (JPEG, PNG, BMP, TIFF)
- Verify ATEM has available media slots

#### Commands Not Working
- Check that ATEM device is connected (green status indicator)
- Verify you have the correct active device selected
- Check browser console for error messages

### Logs

#### Backend Logs
```bash
# Docker
docker logs atem-backend

# Manual installation
# Check error.log and combined.log files
```

#### Frontend Logs
- Open browser Developer Tools → Console
- Check Network tab for failed requests

## Production Deployment

### Security Considerations
- Run behind reverse proxy (nginx, Apache)
- Use HTTPS for production
- Configure firewall rules appropriately
- Consider VPN for remote access

### Performance Optimization
- Use nginx to serve static files
- Enable gzip compression
- Configure appropriate cache headers
- Monitor resource usage

### Monitoring
- Check backend health endpoint: `/health`
- Monitor WebSocket connections
- Track ATEM device connectivity
- Log analysis for troubleshooting

## Contributing

1. Fork the repository
2. Create feature branch (`git checkout -b feature/amazing-feature`)
3. Commit changes (`git commit -m 'Add amazing feature'`)
4. Push to branch (`git push origin feature/amazing-feature`)
5. Open Pull Request

## License

This project is licensed under the MIT License - see the [LICENSE](LICENSE) file for details.

## Acknowledgments

- [Blackmagic Design](https://www.blackmagicdesign.com/) for ATEM hardware
- [atem-connection](https://github.com/nrkno/tv-automation-atem-connection) library
- React, TypeScript, and Node.js communities
- All contributors and testers

## Support

For support, please:
1. Check this README and troubleshooting section
2. Search existing GitHub issues
3. Create a new issue with detailed information
4. Include logs and configuration details

---

**Note**: This is an unofficial third-party application and is not affiliated with Blackmagic Design. ATEM is a trademark of Blackmagic Design.
