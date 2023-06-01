from flask import Flask, request, jsonify, send_file
from flask_cors import CORS
from flask_restx import Api, Resource, fields
from werkzeug.utils import secure_filename
from werkzeug.security import generate_password_hash, check_password_hash
from sqlalchemy import event
from sqlalchemy.engine import Engine
from models.follow import Follow
from models.user import User
from models.tale import Tale
from models.tale_component import TaleComponent
from models.database import db
import os
import shutil

basedir = os.path.abspath(os.path.dirname(__file__))
current_dir = os.path.dirname(os.path.abspath(__file__))


database_path = os.path.join(basedir, '..', 'data', 'database.db')


UPLOAD_FOLDER = os.path.join(basedir, 'profile_pics')
TALE_FOLDER = os.path.join(basedir, 'tale_files')
ALLOWED_EXTENSIONS = {'png', 'jpg', 'jpeg'}  


app = Flask(__name__)
app.config['SQLALCHEMY_DATABASE_URI'] = f'sqlite:///{database_path}'
app.config['UPLOAD_FOLDER'] = UPLOAD_FOLDER
app.config['TALE_FOLDER'] = TALE_FOLDER
db.init_app(app)
cors = CORS(app, resources={r"/*": {"origins": "*"}})
api = Api(app)


# Enable foreign key constraints for SQLite
@event.listens_for(Engine, "connect")
def enable_foreign_keys(dbapi_connection, connection_record):
   cursor = dbapi_connection.cursor()
   cursor.execute("PRAGMA foreign_keys=ON")
   cursor.close()

# Define the User data model for request parsing and response formatting
user_model = api.model('User', {
   'id': fields.Integer(readonly=True),
   'username': fields.String(required=True),
   'email': fields.String(required=True),
   'password': fields.String(required=True),
   'picture': fields.String(),
   'bio': fields.String()
})

user_login_model = api.model('UserLogin', {
   'username': fields.String(required=True),
   'password': fields.String(required=True)
})

tale_model = api.model('Tale', {
   'id': fields.Integer(readonly=True),
   'title': fields.String(required=True),
   'description' : fields.String(),
   'user_id': fields.Integer(required=True)
})

tale_component_model = api.model('TaleComponent', {
   'id': fields.Integer(readonly=True),
   'title': fields.String(required=True),
   'description' : fields.String(),
   'file': fields.String(),
   'tale_id': fields.Integer(required=True)
})

# USER CRUD

@api.route('/register')
class CreateUserResource(Resource):
    def post(self):
        # Parse the request data
        data = request.form
        file = request.files.get('picture')

        # Create a new user object
        new_user = User(
            username=data['username'],
            email=data['email'],
            password=generate_password_hash(data['password']),
            bio=data.get('bio')
        )

        # Save the profile picture if provided
        if file and self.allowed_file(file.filename):
            filename = secure_filename(data['username'] + 'profile_picture')
            _, file_extension = os.path.splitext(file.filename)
            file.save(os.path.join(UPLOAD_FOLDER, filename + file_extension))
            new_user.picture = filename + file_extension

        try:
            # Add the user to the database
            db.session.add(new_user)
            db.session.commit()
        except Exception as e:
            # Handle any errors that occurred during user creation
            return {'message': 'Failed to create user', 'error': str(e)}, 500

        # Return the created user in the response
        return {'message': 'User created successfully', 'user': new_user.to_dict()}, 201

    def allowed_file(self, filename):
        return '.' in filename and \
               filename.rsplit('.', 1)[1].lower() in ALLOWED_EXTENSIONS
   
@api.route('/login')
class LoginResource(Resource):
   @api.expect(user_login_model, validate=True)
   def post(self):
      # Parse the request data
      data = api.payload

      try:
         # Retrieve the user from the database by email
         user = User.query.filter_by(username=data['username']).first()

         if not user or not check_password_hash(user.password, data['password']):
            return {'message': 'Invalid credentials'}, 401
      except Exception as e:
         # Handle any errors that occurred during user creation
         return {'message': 'Login failed', 'error': str(e)}, 500


      return {'message': 'Login successful', 'username': user.username}, 200
   


   

@api.route('/users/<string:username>')
class UserUsernameResource(Resource):
   @api.marshal_with(user_model)
   def get(self, username):
      # Retrieve the user from the database by username
      user = User.query.filter_by(username=username).first()

      if not user:
         return {'message': 'User not found'}, 404

      return user



@api.route('/users/<int:user_id>')
class UserResource(Resource):
   @api.marshal_with(user_model)
   def get(self, user_id):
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
   
@app.route('/profile_pics/<path:filename>')
def serve_profile_picture(filename):
    folder = 'profile_pics'
    path = os.path.join(folder, filename)
    return send_file(path)

@api.route('/user-id/<string:username>')
class UserIdResource(Resource):
   def get(self, username):
      # Retrieve the user from the database by username
      user = User.query.filter_by(username=username).first()

      if not user:
         return {'message': 'User not found'}, 404

      return {'user_id': user.id}
   
@api.route('/users/<int:follower_id>/follow/<int:followed_id>')
class UserFollowResource(Resource):
    def post(self, follower_id, followed_id):
      # Retrieve the follower and followed users from the database
      follower = User.query.get(follower_id)
      followed = User.query.get(followed_id)

      if not follower or not followed:
         return {'message': 'User not found'}, 404

      if follower == followed:
         return {'message': 'Cannot follow yourself'}, 400

      if followed in follower.followers:
         return {'message': 'Already following this user'}, 400
      
      new_follow = Follow(follower_id=follower_id, followee_id=followed_id)

      try:
         # Add the relationship to the database
         db.session.add(new_follow)
         db.session.commit()
      except Exception as e:
         return {'message': 'Failed to follow user', 'error': str(e)}, 500

      return {'message': 'User followed successfully'}

    def delete(self, follower_id, followed_id):
      # Retrieve the follower and followed users from the database
      follower = User.query.get(follower_id)
      followed = User.query.get(followed_id)
      follow = Follow.query.filter_by(follower_id=follower_id, followee_id=followed_id).first()

      if not follower or not followed:
         return {'message': 'User not found'}, 404

      try:
         # Remove the relationship from the database
         db.session.delete(follow)
         db.session.commit()
      except Exception as e:
         return {'message': 'Failed to unfollow user', 'error': str(e)}, 500

      return {'message': 'User unfollowed successfully'}
    
@api.route('/users/<int:user_id>/followees')
class UserFolloweesResource(Resource):
   def get(self, user_id):
      # Retrieve the user from the database
      user = User.query.get(user_id)
      if not user:
         return {'message': 'User not found'}, 404

      # Retrieve the followees of the user
      followees = user.followees

      # Prepare the response data
      followees_data = []
      for followee in followees:
         followees_data.append({
               'id': followee.followee_id,
         })

      return {'followees': followees_data}

@api.route('/users/<int:user_id>/followers')
class UserFollowersResource(Resource):
   def get(self, user_id):
      # Retrieve the user from the database
      user = User.query.get(user_id)
      if not user:
         return {'message': 'User not found'}, 404

      # Retrieve the followees of the user
      followers = user.followers

      # Prepare the response data
      followers_data = []
      for follower in followers:
         followers_data.append({
               'id': follower.followee_id,
         })

      return {'followers': followers_data}
   
# TALE CRUD

@api.route('/create-tale')
class TaleResource(Resource):
   @api.expect(tale_model, validate=True)
   def post(self):
      # Parse the request data
      data = api.payload

      # Create a new tale object
      new_tale = Tale(
         title=data['title'],
         description=data['description'],
         user_id=data.get('user_id')
      )

      try:
         # Add the tale to the database
         db.session.add(new_tale)
         db.session.commit()
      except Exception as e:
         # Handle any errors that occurred during tale creation
         return {'message': 'Failed to create tale', 'error': str(e)}, 500

      # Return the created tale in the response
      return {'message': 'Tale created successfully', 'tale': new_tale.to_dict()}, 201
   
@api.route('/tales/<int:tale_id>')
class TaleResource(Resource):
   @api.marshal_with(tale_model)
   def get(self, tale_id):
      # Retrieve the tale from the database by ID
      tale = Tale.query.get(tale_id)

      if not tale:
         return {'message': 'Tale not found'}, 404

      return tale
   
   @api.expect(tale_model, validate=True)
   @api.marshal_with(tale_model)
   def put(self, tale_id):
      # Retrieve the tale from the database by ID
      tale = Tale.query.get(tale_id)

      if not tale:
         return {'message': 'Tale not found'}, 404

      # Update the tale object with the new data
      tale.title = api.payload['title']
      tale.description = api.payload['description']
      tale.user_id = api.payload['user_id']

      try:
         # Commit the changes to the database
         db.session.commit()
      except Exception as e:
         return {'message': 'Failed to update tale', 'error': str(e)}, 500

      return tale
   
   def delete(self, tale_id):
      # Retrieve the tale from the database by ID
      tale = Tale.query.get(tale_id)

      if not tale:
         return {'message': 'Tale not found'}, 404

      try:
         # Delete the tale from the database
         db.session.delete(tale)
         db.session.commit()
      except Exception as e:
         return {'message': 'Failed to delete tale', 'error': str(e)}, 500

      return {'message': 'Tale deleted'}
   
@api.route('/users/<int:user_id>/tales')
class UserTalesResource(Resource):
   @api.marshal_list_with(tale_model)
   def get(self, user_id):
      # Retrieve the user from the database by ID
      user = User.query.get(user_id)

      if not user:
         return {'message': 'User not found'}, 404

      # Retrieve the tales from the database for the specified user ID
      tales = Tale.query.filter_by(user_id=user_id).all()

      return tales
   
# TALE COMPONENT CRUD
   
@api.route('/create-tale-component')
class TaleComponentResource(Resource):
   @api.expect(tale_component_model, validate=True)
   def post(self):
      # Parse the request data
      data = api.payload

      # Create a new tale component object
      new_tale_component = TaleComponent(
         title=data['title'],
         description=data['description'],
         tale_id=data.get('tale_id')
      )

      if 'file' in data:
         file_path = data['file']
         if self.allowed_file(file_path):
            # Get the original file name and extension
            filename = secure_filename(str(data['tale_id']) + 'tale_component')  # Or use any desired filename
            _, file_extension = os.path.splitext(file_path)

            # Generate the destination file path with the correct extension
            destination_path = os.path.join(TALE_FOLDER, filename + file_extension)

            # Copy the image file from the source path to the destination path
            shutil.copyfile(file_path, destination_path)

            new_tale_component.file = destination_path

      try:
         # Add the tale component to the database
         db.session.add(new_tale_component)
         db.session.commit()
      except Exception as e:
         # Handle any errors that occurred during tale component creation
         return {'message': 'Failed to create tale component', 'error': str(e)}, 500

      # Return the created tale component in the response
      return {'message': 'Tale component created successfully', 'tale': new_tale_component.to_dict()}, 201
   
   def allowed_file(self, filename):
      return '.' in filename and \
            filename.rsplit('.', 1)[1].lower() in ALLOWED_EXTENSIONS
   
@app.route('/tale_files/<path:filename>')
def serve_tale_file(filename):
   return send_file(filename)
   
@api.route('/tale-components/<int:tale_component_id>')
class TaleComponentResource(Resource):
   @api.marshal_with(tale_component_model)
   def get(self, tale_component_id):
      # Retrieve the tale component from the database by ID
      tale_component = TaleComponent.query.get(tale_component_id)

      if not tale_component:
         return {'message': 'Tale component not found'}, 404

      return tale_component
   
   @api.expect(tale_component_model, validate=True)
   @api.marshal_with(tale_component_model)
   def put(self, tale_component_id):
      # Retrieve the tale component from the database by ID
      tale_component = TaleComponent.query.get(tale_component_id)

      if not tale_component:
         return {'message': 'Tale component not found'}, 404

      # Update the tale component object with the new data
      tale_component.title = api.payload['title']
      tale_component.description = api.payload['description']
      tale_component.file = api.payload['file']
      tale_component.tale_id = api.payload['tale_id']

      try:
         # Commit the changes to the database
         db.session.commit()
      except Exception as e:
         return {'message': 'Failed to update tale component', 'error': str(e)}, 500

      return tale_component
   
   def delete(self, tale_component_id):
      # Retrieve the tale component from the database by ID
      tale_component = TaleComponent.query.get(tale_component_id)

      if not tale_component:
         return {'message': 'Tale component not found'}, 404

      try:
         # Delete the tale component from the database
         db.session.delete(tale_component)
         db.session.commit()
      except Exception as e:
         return {'message': 'Failed to delete tale component', 'error': str(e)}, 500

      return {'message': 'Tale component deleted'}
   
@api.route('/tales/<int:tale_id>/tale-components')
class TaleTaleComponentsResource(Resource):
   @api.marshal_list_with(tale_component_model)
   def get(self, tale_id):
      # Retrieve the tale from the database by ID
      tale = Tale.query.get(tale_id)

      if not tale:
         return {'message': 'Tale not found'}, 404
      
      tale_components = TaleComponent.query.filter_by(tale_id=tale_id).all()

      return tale_components
   
if __name__ == '__main__':
   with app.app_context():
      #db.drop_all()
      db.create_all()
   app.run(debug=True)
