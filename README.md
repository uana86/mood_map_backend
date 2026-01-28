# Mood Map - Interactive Emotion Mapping Application

A Flask-based web application that allows users to map their emotions on an interactive world map. Built with Bootstrap 5, Leaflet.js, and Chart.js.

## Features

- 🗺️ **Interactive Map**: Click anywhere on the world map to add your current mood
- 😊 **Four Emotions**: Happy, Sad, Excited, and Calm
- 📊 **Statistics**: Real-time bar chart showing mood distribution
- 🎨 **Color-Coded Markers**: Each emotion has its own color on the map
- 🔍 **Filters**: Toggle which emotions are displayed on the map
- 💾 **Persistence**: Data stored in SQLite database
- 📱 **Responsive Design**: Works on desktop, tablet, and mobile devices
- ✨ **Animations**: Smooth animations using Animate.css

## Project Structure

```
mood_map_backend/
├── app.py                 # Flask application with REST API
├── models.py              # SQLAlchemy database models
├── requirements.txt       # Python dependencies
├── templates/
│   └── index.html        # Main HTML template
└── static/
    ├── css/
    │   └── styles.css    # Custom styles
    └── js/
        └── main.js       # JavaScript for interactivity
```

## Installation

### Step 1: Create Virtual Environment

**On macOS/Linux:**
```bash
cd mood_map_backend
python3 -m venv venv
source venv/bin/activate
```

**On Windows:**
```bash
cd mood_map_backend
python -m venv venv
venv\Scripts\activate
```

### Step 2: Install Dependencies

```bash
pip install -r requirements.txt
```

### Step 3: Run the Application

```bash
python app.py
```

The application will start on `http://127.0.0.1:5000/`

## Usage

1. **Select an Emotion**: Click one of the emotion buttons (Happy, Sad, Excited, or Calm) in the sidebar
2. **Add to Map**: Click anywhere on the map to place a marker with your selected emotion
3. **View Statistics**: Check the bar chart in the sidebar to see mood distribution
4. **Filter Emotions**: Use the checkboxes to show/hide specific emotions on the map
5. **View Recent Moods**: Scroll down to see the last 10 moods added

## API Endpoints

### GET /api/moods
Returns all moods in JSON format.

**Response:**
```json
{
  "success": true,
  "moods": [
    {
      "id": 1,
      "emotion": "Happy",
      "color": "#FFD700",
      "latitude": 51.505,
      "longitude": -0.09,
      "timestamp": "2026-01-27T12:00:00"
    }
  ]
}
```

### POST /api/moods
Creates a new mood entry.

**Request Body:**
```json
{
  "emotion": "Happy",
  "latitude": 51.505,
  "longitude": -0.09
}
```

**Response:**
```json
{
  "success": true,
  "mood": {
    "id": 1,
    "emotion": "Happy",
    "color": "#FFD700",
    "latitude": 51.505,
    "longitude": -0.09,
    "timestamp": "2026-01-27T12:00:00"
  }
}
```

## Technologies Used

- **Backend**: Flask 2.3, Flask-RESTful, Flask-CORS, SQLAlchemy 2.0
- **Frontend**: Bootstrap 5, Leaflet.js, Chart.js, Animate.css
- **Database**: SQLite (moods.db)

## Database Schema

The `Mood` model includes:
- `id`: Primary key
- `emotion`: One of ["Happy", "Sad", "Excited", "Calm"]
- `color`: Hex color code for the emotion
- `latitude`: Float (-90 to 90)
- `longitude`: Float (-180 to 180)
- `timestamp`: DateTime (auto-generated)

## Development

The database file `moods.db` will be created automatically on first run. To reset the database, simply delete the file and restart the application.

## License

This project is open source and available for educational purposes.
