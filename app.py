from flask import Flask, request, jsonify, send_from_directory
from flask_cors import CORS
import json
import os
from datetime import datetime

app = Flask(__name__)
CORS(app)

DB_FILE = "messages.json"

# Inisialisasi file
if not os.path.exists(DB_FILE):
    with open(DB_FILE, "w") as f:
        json.dump([], f)

@app.route('/')
def index():
    return send_from_directory('static', 'index.html')

# Route baru untuk akses inbox kamu
@app.route('/admin')
def admin_page():
    return send_from_directory('static', 'admin.html')

@app.route('/static/<path:path>')
def send_static(path):
    return send_from_directory('static', path)

@app.route('/api/login', methods=['POST'])
def login():
    data = request.json
    if data.get("username") == "myonlyonestar":
        return jsonify({"status": "success"})
    return jsonify({"status": "wrong"}), 401

@app.route('/api/unlock', methods=['POST'])
def unlock():
    data = request.json
    if data.get("password") == "awan":
        return jsonify({"status": "unlocked"})
    return jsonify({"status": "locked"}), 401

@app.route('/api/save-message', methods=['POST'])
def save_message():
    data = request.json
    new_entry = {
        "sender": "Bean ✨",
        "message": data.get("message"),
        "timestamp": datetime.now().strftime("%d %b %Y, %H:%M")
    }
    with open(DB_FILE, "r+") as f:
        messages = json.load(f)
        messages.append(new_entry)
        f.seek(0)
        json.dump(messages, f, indent=4)
    return jsonify({"status": "saved"})

@app.route('/api/view-inbox')
def view_inbox():
    with open(DB_FILE, "r") as f:
        return jsonify(json.load(f))

if __name__ == '__main__':
    app.run(debug=True, port=5000)