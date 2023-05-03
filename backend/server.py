from flask import Flask
import sqlite3

app = Flask(__name__)
conn = sqlite3.connect('data/database.db')

@app.route("/members")
def members():
   return {"members": ["Member1", "Member2"]}

if __name__ == "__main__":
   app.run(debug=True)