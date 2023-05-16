from models.database import db
from sqlalchemy.orm import validates


class TaleComponent(db.Model):
    __tablename__ = 'tale_components'

    id = db.Column(db.Integer, primary_key=True)
    title = db.Column(db.String(100), unique=False, nullable=False)
    description = db.Column(db.Text, unique=False, nullable=True)
    file = db.Column(db.Text, unique=False, nullable=True)
    tale_id = db.Column(db.Integer, db.ForeignKey('tales.id'), nullable=False)

    tale = db.relationship('Tale', back_populates='tale_components')

    @validates('description', 'file')
    def validate_fields(self, key, field):
        if not self.description and not self.file is None:
            raise ValueError("Either description or file must have a value.")
        return field
    
    def to_dict(self):
        return {
            'id': self.id,
            'title': self.title,
            'description': self.description,
            'file': self.file,
            'tale_id': self.tale_id
        }