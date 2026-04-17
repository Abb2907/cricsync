# 🏏 CricSync: Real-Time IPL Stadium Management Dashboard

CricSync is a real-time stadium management solution designed specifically for the intense, high-energy environment of Indian Premier League (IPL) matches. The goal is to optimize fan movement, minimize congestion during critical breaks (strategic timeouts, innings breaks), and enhance the physical event experience.

This project simulates a live dashboard using WebSockets to push synchronized data to end-users based on their physical location within the stadium.

## ✨ Core Features

*   **⛩️ Gate & Security Flow**: Real-time crowd density monitoring at specific stadium entry/exit gates to direct crowds effectively.
*   **🍔 Smart Concessions**: Live wait time approximations for food and merchandise stalls near the user's specific stand.
*   **🚻 Restroom Tracker**: Real-time occupancy status utilizing a simple traffic-light indicator (Green = Low Wait, Yellow = Moderate, Red = Full).
*   **⏱️ Match Pulse**: Synchronized live countdown timers for match events (e.g., Strategic Timeouts) so fans know exactly when to sprint back to their seats.
*   **🎇 Flash-Sync (Admin Hook)**: An admin-triggered synchronized light show powered by the fans' smartphones to celebrate boundaries or wickets.

## 🛠️ Tech Stack

*   **Backend:** Node.js, Express.js
*   **Real-time Engine:** Socket.io
*   **Frontend:** HTML5, CSS3 (Glassmorphism, Neon Dark Mode), Vanilla JavaScript
*   **Data Emulation:** Node.js `setInterval` logic randomly fluctuating stand congestion every 2 seconds.

## 📂 Project Structure

```text
cric_sync/
├── server.js          # Node.js/Express backend and Socket.io simulation logic
├── package.json       # Project dependencies (express, socket.io)
└── public/            # Frontend static assets
    ├── index.html     # Main dashboard layout
    ├── style.css      # Premium dark-mode stadium aesthetics
    └── client.js      # Frontend Socket.io event receivers and UI manipulation
```

## 🚀 How to Run Locally

1.  **Install Dependencies:**
    Ensure you have Node.js installed. Navigate to the project directory and run:
    ```bash
    npm install
    ```

2.  **Start the Server:**
    ```bash
    node server.js
    ```
    You should see an output: `CricSync Server running on http://localhost:3000`

3.  **View the App:**
    Open your browser and navigate to [http://localhost:3000](http://localhost:3000).

## 🧪 How to use the Demo

*   **Switch Stands**: Use the dropdown in the header to switch between "North Stand", "South Stand", and "VIP Box". Notice how the data specific to that stand updates instantly thanks to Socket.io Rooms.
*   **Admin Controls**: Scroll to the bottom of the page to find the demo admin controls.
    *   Click **Start Timeout** to trigger the global match pulse countdown banner across all connected clients.
    *   Click **Trigger Flash-Sync ⚡** to test the strobe light effect across all connected clients.
