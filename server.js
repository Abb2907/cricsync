const express = require('express');
const http = require('http');
const { Server } = require('socket.io');
const path = require('path');

const app = express();
const server = http.createServer(app);
const io = new Server(server);

const PORT = process.env.PORT || 3000;

// Serve static files from the 'public' directory
app.use(express.static(path.join(__dirname, 'public')));

// Global state simulation
let stadiumState = {
  global: {
    matchPulseRemaining: 150, // 2:30 in seconds
    isTimeout: false
  },
  stands: {
    'North Stand': {
      gateDensity: 45,
      foodWait: 5,
      restroom: 'Green'
    },
    'South Stand': {
      gateDensity: 80,
      foodWait: 15,
      restroom: 'Red'
    },
    'VIP Box': {
      gateDensity: 10,
      foodWait: 2,
      restroom: 'Green'
    }
  }
};

// Map wait times to colors for restrooms automatically
function calculateRestroomStatus(density) {
    if (density < 40) return 'Green';
    if (density < 75) return 'Yellow';
    return 'Red';
}

// Data simulation loop
setInterval(() => {
  // Update global match pulse
  if (stadiumState.global.isTimeout) {
      if (stadiumState.global.matchPulseRemaining > 0) {
          stadiumState.global.matchPulseRemaining -= 1;
      } else {
          stadiumState.global.isTimeout = false; // Timeout over
      }
      io.to('global').emit('match_pulse', {
          remaining: stadiumState.global.matchPulseRemaining,
          active: stadiumState.global.isTimeout
      });
  }

  // Randomly fluctuate stand local data to simulate live sensors
  for (let standName in stadiumState.stands) {
      const stand = stadiumState.stands[standName];
      
      // Fluctuate density by -5 to +5, bounding between 5 and 100
      let densityChange = Math.floor(Math.random() * 11) - 5;
      stand.gateDensity = Math.max(5, Math.min(100, stand.gateDensity + densityChange));
      
      // Fluctuate food wait by -2 to +2
      let foodWaitChange = Math.floor(Math.random() * 5) - 2;
      stand.foodWait = Math.max(0, stand.foodWait + foodWaitChange);
      
      stand.restroom = calculateRestroomStatus(stand.gateDensity);

      // Emit to that specific room
      io.to(`stand:${standName}`).emit('local_update', stand);
  }
}, 2000); // Send updates every 2 seconds for a responsive feel

// Socket connection handling
io.on('connection', (socket) => {
    console.log(`New user connected: ${socket.id}`);
    
    // Everyone joins the global room for stadium-wide alerts (like flash sync)
    socket.join('global');

    // User joins a specific stand room
    socket.on('join_stand', (standName) => {
        // Leave previous stands if any (except global)
        Array.from(socket.rooms).forEach(room => {
            if (room !== socket.id && room !== 'global') {
                socket.leave(room);
            }
        });

        socket.join(`stand:${standName}`);
        console.log(`User ${socket.id} joined ${standName}`);
        
        // Send immediate current state for this stand
        if (stadiumState.stands[standName]) {
            socket.emit('local_update', stadiumState.stands[standName]);
        }
    });

    // Admin trigger for flash sync
    socket.on('trigger_flash_sync', () => {
        console.log("Flash Sync Triggered by admin!");
        io.to('global').emit('flash_sync', { pattern: 'strobe', duration: 4000 });
    });

    // Admin trigger for timeout
    socket.on('trigger_timeout', () => {
        console.log("Timeout triggered by admin!");
        stadiumState.global.isTimeout = true;
        stadiumState.global.matchPulseRemaining = 150; // 2m30s
    });

    socket.on('disconnect', () => {
        console.log(`User disconnected: ${socket.id}`);
    });
});

server.listen(PORT, () => {
    console.log(`CricSync Server running on http://localhost:${PORT}`);
});
