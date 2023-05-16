from flask import Flask, request
from flask_cors import CORS
from flask_restx import Api, Resource, fields
from werkzeug.security import generate_password_hash
from models.user import User
from models.tale import Tale
from models.database import db
import os

basedir = os.path.abspath(os.path.dirname(__file__))
database_path = os.path.join(basedir, '..', 'data', 'database.db')

app = Flask(__name__)
app.config['SQLALCHEMY_DATABASE_URI'] = f'sqlite:///{database_path}'
db.init_app(app)
cors = CORS(app, resources={r"/*": {"origins": "*"}})
api = Api(app)

# Define the User data model for request parsing and response formatting
user_model = api.model('User', {
   'id': fields.Integer(readonly=True),
   'username': fields.String(required=True),
   'email': fields.String(required=True),
   'password': fields.String(required=True),
   'picture': fields.String(),
   'bio': fields.String()
})

tale_model = api.model('Tale', {
   'id': fields.Integer(readonly=True),
   'title': fields.String(required=True),
   'description' : fields.String(),
   'user_id': fields.Integer(required=True)
})


@api.route('/create-user')
class UserResource(Resource):
   @api.expect(user_model, validate=True)
   def post(self):
      # Parse the request data
      data = api.payload

      # Create a new user object
      new_user = User(
         username=data['username'],
         email=data['email'],
         password=generate_password_hash(data['password']),
         picture=data.get('picture'),
         bio=data.get('bio')
      )

      try:
         # Add the user to the database
         db.session.add(new_user)
         db.session.commit()
      except Exception as e:
         # Handle any errors that occurred during user creation
         return {'message': 'Failed to create user', 'error': str(e)}, 500

      # Return the created user in the response
      return {'message': 'User created successfully', 'user': new_user.to_dict()}, 201


@api.route('/users/<int:user_id>')
class UserResource(Resource):
   @api.marshal_with(user_model)
   def get(self, user_id):
      # Retrieve the user from the database by ID
      user = User.query.get(user_id)

      if not user:
         return {'message': 'User not found'}, 404

      return user
   
   @api.expect(user_model, validate=True)
   @api.marshal_with(user_model)
   def put(self, user_id):
      # Retrieve the user from the database by ID
      user = User.query.get(user_id)

      if not user:
         return {'message': 'User not found'}, 404

      # Update the user object with the new data
      user.username = api.payload['username']
      user.email = api.payload['email']
      user.password = api.payload['password']
      user.picture = api.payload['picture']
      user.bio = api.payload['bio']

      try:
         # Commit the changes to the database
         db.session.commit()
      except Exception as e:
         return {'message': 'Failed to update user', 'error': str(e)}, 500

      return user
   
   def delete(self, user_id):
      # Retrieve the user from the database by ID
      user = User.query.get(user_id)

      if not user:
         return {'message': 'User not found'}, 404

      try:
         # Delete the user from the database
         db.session.delete(user)
         db.session.commit()
      except Exception as e:
         return {'message': 'Failed to delete user', 'error': str(e)}, 500

      return {'message': 'User deleted'}
   
@api.route('/create-tale')
class TaleResource(Resource):
   @api.expect(tale_model, validate=True)
   def post(self):
      # Parse the request data
      data = api.payload

      # Create a new user object
      new_tale = Tale(
         title=data['title'],
         description=data['description'],
         user_id=data.get('user_id')
      )

      try:
         # Add the user to the database
         db.session.add(new_tale)
         db.session.commit()
      except Exception as e:
         # Handle any errors that occurred during user creation
         return {'message': 'Failed to create tale', 'error': str(e)}, 500

      # Return the created user in the response
      return {'message': 'Tale created successfully', 'user': new_tale.to_dict()}, 201

if __name__ == '__main__':
   with app.app_context():
      db.create_all()
   app.run(debug=True)
