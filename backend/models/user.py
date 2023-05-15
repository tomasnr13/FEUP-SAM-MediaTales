from models.database import db
from sqlalchemy.orm import validates, relationship
import re


class User(db.Model):
    __tablename__ = 'users'

    id = db.Column(db.Integer, primary_key=True)
    username = db.Column(db.String(50), unique=True, nullable=False)
    email = db.Column(db.String(50), unique=True, nullable=False)
    password = db.Column(db.Text, nullable=False)
    picture = db.Column(db.Text, nullable=True)
    bio = db.Column(db.Text, nullable=True)

    tales = relationship("Tale", back_populates="user")

    @validates("email")
    def validate_email(self, key, email) -> str:
        if not re.fullmatch(r'[A-Za-z0-9._%+-]+@[A-Za-z0-9.-]+.[A-Z|a-z]{2,}', email):
            raise ValueError("failed email validation")
        return email

    @validates('password')
    def validate_password(self, key, password) -> str:
        """
        Validator for field User password
        """
        if len(password) < 8 or len(password) > 40:
            raise ValueError('invalid password length')
        return password
    
    def to_dict(self):
        return {
            'id': self.id,
            'username': self.username,
            'email': self.email,
            'password': self.password,
            'picture': self.picture,
            'bio': self.bio
        }

