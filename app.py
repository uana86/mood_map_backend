from flask import Flask, render_template
from flask_restful import Api, Resource, reqparse
from flask_cors import CORS
from sqlalchemy import create_engine
from sqlalchemy.orm import sessionmaker
from models import Base, Mood
from datetime import datetime

app = Flask(__name__)
CORS(app)
api = Api(app)

# Database setup
engine = create_engine('sqlite:///moods.db', echo=False)
Base.metadata.create_all(engine)
Session = sessionmaker(bind=engine)

# Allowed emotions and their colors
EMOTION_COLORS = {
    'Happy': '#FFD700',    # Yellow
    'Sad': '#4169E1',      # Blue
    'Excited': '#FF8C00',  # Orange
    'Calm': '#32CD32'      # Green
}

ALLOWED_EMOTIONS = list(EMOTION_COLORS.keys())

# Request parser for POST requests
parser = reqparse.RequestParser()
parser.add_argument('emotion', type=str, required=True, help='Emotion is required')
parser.add_argument('latitude', type=float, required=True, help='Latitude is required')
parser.add_argument('longitude', type=float, required=True, help='Longitude is required')


class MoodsResource(Resource):
    def get(self):
        """GET /api/moods - Returns all moods in JSON format"""
        session = Session()
        try:
            moods = session.query(Mood).order_by(Mood.timestamp.desc()).all()
            return {
                'success': True,
                'moods': [mood.to_dict() for mood in moods]
            }, 200
        except Exception as e:
            return {
                'success': False,
                'error': str(e)
            }, 500
        finally:
            session.close()
    
    def post(self):
        """POST /api/moods - Creates a new mood entry"""
        args = parser.parse_args()
        emotion = args['emotion']
        latitude = args['latitude']
        longitude = args['longitude']
        
        # Validate emotion
        if emotion not in ALLOWED_EMOTIONS:
            return {
                'success': False,
                'error': f'Invalid emotion. Must be one of: {", ".join(ALLOWED_EMOTIONS)}'
            }, 400
        
        # Validate coordinates
        if not (-90 <= latitude <= 90) or not (-180 <= longitude <= 180):
            return {
                'success': False,
                'error': 'Invalid coordinates. Latitude must be between -90 and 90, longitude between -180 and 180'
            }, 400
        
        session = Session()
        try:
            new_mood = Mood(
                emotion=emotion,
                color=EMOTION_COLORS[emotion],
                latitude=latitude,
                longitude=longitude,
                timestamp=datetime.utcnow()
            )
            session.add(new_mood)
            session.commit()
            
            return {
                'success': True,
                'mood': new_mood.to_dict()
            }, 201
        except Exception as e:
            session.rollback()
            return {
                'success': False,
                'error': str(e)
            }, 500
        finally:
            session.close()


# Register API endpoints
api.add_resource(MoodsResource, '/api/moods')


@app.route('/')
def index():
    """Render the main page"""
    return render_template('index.html')


if __name__ == '__main__':
    app.run(debug=True, host='127.0.0.1', port=5000)
