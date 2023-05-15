from flask import Flask
from flask_restx import Api, Resource, fields
from models.user import User
from models.database import db
import os

basedir = os.path.abspath(os.path.dirname(__file__))
database_path = os.path.join(basedir, '..', 'data', 'database.db')

app = Flask(__name__)
app.config['SQLALCHEMY_DATABASE_URI'] = f'sqlite:///{database_path}'
db.init_app(app)
api = Api(app)

user_model = api.model('User', {
   'username': fields.String(required=True),
   'email': fields.String(required=True),
   'password': fields.String(required=True),
   'picture': fields.String(required=False),
   'bio': fields.String(required=False),
})

class CreateUserResource(Resource):
   @api.doc('create_user')
   @api.expect(user_model)
   def post(self):
      data = api.payload
      new_user = User(username=data['username'], email=data['email'], password=data['password'], picture=data['picture'], bio=data['bio'])
      db.session.add(new_user)
      db.session.commit()
      return {'message': 'User created successfully'}, 201
    
api.add_resource(CreateUserResource, '/create_user')

if __name__ == '__main__':
   with app.app_context():
      db.create_all()
   app.run(debug=True)
