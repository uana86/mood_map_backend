from sqlalchemy import Column, Integer, String, Float, DateTime
from sqlalchemy.ext.declarative import declarative_base
from datetime import datetime

Base = declarative_base()

class Mood(Base):
    __tablename__ = 'moods'
    
    id = Column(Integer, primary_key=True)
    emotion = Column(String(50), nullable=False)
    color = Column(String(7), nullable=False)  # Hex color code
    latitude = Column(Float, nullable=False)
    longitude = Column(Float, nullable=False)
    timestamp = Column(DateTime, default=datetime.utcnow, nullable=False)
    
    def to_dict(self):
        """Convert Mood instance to dictionary for JSON serialization"""
        return {
            'id': self.id,
            'emotion': self.emotion,
            'color': self.color,
            'latitude': self.latitude,
            'longitude': self.longitude,
            'timestamp': self.timestamp.isoformat() if self.timestamp else None
        }
