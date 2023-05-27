from models.database import db

class Follow(db.Model):
    __tablename__ = 'follows'
    
    follower_id = db.Column(db.Integer, db.ForeignKey('users.id'), primary_key=True)
    followee_id = db.Column(db.Integer, db.ForeignKey('users.id'), primary_key=True)