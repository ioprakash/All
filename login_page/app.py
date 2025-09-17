from flask import Flask, request, jsonify, send_from_directory
from flask_cors import CORS
import jwt
import bcrypt
import json
import os
from datetime import datetime, timedelta
from functools import wraps

app = Flask(__name__)
CORS(app)
app.config['SECRET_KEY'] = 'your-secret-key-change-in-production'

USERS_FILE = 'users.json'

def load_users():
    try:
        with open(USERS_FILE, 'r') as f:
            return json.load(f)
    except FileNotFoundError:
        return []

def save_users(users):
    with open(USERS_FILE, 'w') as f:
        json.dump(users, f, indent=2)

def init_users():
    if not os.path.exists(USERS_FILE):
        users = [
            {'id': 1, 'username': 'admin', 'password': bcrypt.hashpw('admin123'.encode(), bcrypt.gensalt()).decode(), 'role': 'admin', 'email': 'admin@example.com', 'active': True},
            {'id': 2, 'username': 'user', 'password': bcrypt.hashpw('user123'.encode(), bcrypt.gensalt()).decode(), 'role': 'user', 'email': 'user@example.com', 'active': True},
            {'id': 3, 'username': 'guest', 'password': bcrypt.hashpw('guest123'.encode(), bcrypt.gensalt()).decode(), 'role': 'guest', 'email': 'guest@example.com', 'active': True}
        ]
        save_users(users)

def token_required(f):
    @wraps(f)
    def decorated(*args, **kwargs):
        token = request.headers.get('Authorization')
        if not token or not token.startswith('Bearer '):
            return jsonify({'error': 'Access token required'}), 401
        try:
            token = token.split(' ')[1]
            data = jwt.decode(token, app.config['SECRET_KEY'], algorithms=['HS256'])
            current_user = data
        except:
            return jsonify({'error': 'Invalid token'}), 403
        return f(current_user, *args, **kwargs)
    return decorated

def role_required(roles):
    def decorator(f):
        @wraps(f)
        def decorated(current_user, *args, **kwargs):
            if current_user['role'] not in roles:
                return jsonify({'error': 'Insufficient permissions'}), 403
            return f(current_user, *args, **kwargs)
        return decorated
    return decorator

@app.route('/')
def index():
    return send_from_directory('public', 'index.html')

@app.route('/register')
def register_page():
    return send_from_directory('public', 'register.html')

@app.route('/<path:filename>')
def static_files(filename):
    return send_from_directory('public', filename)

@app.route('/api/login', methods=['POST'])
def login():
    data = request.get_json()
    username = data.get('username')
    password = data.get('password')
    
    if not username or not password:
        return jsonify({'error': 'Username and password required'}), 400
    
    users = load_users()
    user = next((u for u in users if u['username'] == username and u['active']), None)
    
    if not user or not bcrypt.checkpw(password.encode(), user['password'].encode()):
        return jsonify({'error': 'Invalid credentials'}), 401
    
    token = jwt.encode({
        'id': user['id'],
        'username': user['username'],
        'role': user['role'],
        'exp': datetime.utcnow() + timedelta(hours=24)
    }, app.config['SECRET_KEY'])
    
    return jsonify({
        'token': token,
        'user': {'id': user['id'], 'username': user['username'], 'role': user['role'], 'email': user['email']}
    })

@app.route('/api/profile')
@token_required
def profile(current_user):
    users = load_users()
    user = next((u for u in users if u['id'] == current_user['id']), None)
    if not user:
        return jsonify({'error': 'User not found'}), 404
    return jsonify({'id': user['id'], 'username': user['username'], 'role': user['role'], 'email': user['email']})

@app.route('/api/users')
@token_required
@role_required(['admin'])
def get_users(current_user):
    users = load_users()
    return jsonify([{'id': u['id'], 'username': u['username'], 'role': u['role'], 'email': u['email'], 'active': u['active']} for u in users])

@app.route('/api/users/<int:user_id>/reset-password', methods=['POST'])
@token_required
@role_required(['admin'])
def reset_user_password(current_user, user_id):
    data = request.get_json()
    new_password = data.get('newPassword', 'password123')
    
    users = load_users()
    user_index = next((i for i, u in enumerate(users) if u['id'] == user_id), None)
    
    if user_index is None:
        return jsonify({'error': 'User not found'}), 404
    
    users[user_index]['password'] = bcrypt.hashpw(new_password.encode(), bcrypt.gensalt()).decode()
    save_users(users)
    return jsonify({'message': 'Password reset successfully'})

@app.route('/api/users/<int:user_id>/toggle-status', methods=['POST'])
@token_required
@role_required(['admin'])
def toggle_user_status(current_user, user_id):
    users = load_users()
    user_index = next((i for i, u in enumerate(users) if u['id'] == user_id), None)
    
    if user_index is None:
        return jsonify({'error': 'User not found'}), 404
    
    users[user_index]['active'] = not users[user_index]['active']
    save_users(users)
    return jsonify({'message': 'User status updated', 'active': users[user_index]['active']})

@app.route('/api/register', methods=['POST'])
def register():
    data = request.get_json()
    username = data.get('username')
    password = data.get('password')
    email = data.get('email')
    
    if not username or not password or not email:
        return jsonify({'error': 'All fields required'}), 400
    
    users = load_users()
    if any(u['username'] == username for u in users):
        return jsonify({'error': 'Username already exists'}), 400
    
    new_user = {
        'id': max([u['id'] for u in users], default=0) + 1,
        'username': username,
        'password': bcrypt.hashpw(password.encode(), bcrypt.gensalt()).decode(),
        'role': 'user',
        'email': email,
        'active': True
    }
    
    users.append(new_user)
    save_users(users)
    return jsonify({'message': 'User registered successfully'}), 201

@app.route('/api/change-password', methods=['POST'])
@token_required
def change_password(current_user):
    data = request.get_json()
    current_password = data.get('currentPassword')
    new_password = data.get('newPassword')
    
    if not current_password or not new_password:
        return jsonify({'error': 'Both passwords required'}), 400
    
    users = load_users()
    user_index = next((i for i, u in enumerate(users) if u['id'] == current_user['id']), None)
    
    if user_index is None:
        return jsonify({'error': 'User not found'}), 404
    
    if not bcrypt.checkpw(current_password.encode(), users[user_index]['password'].encode()):
        return jsonify({'error': 'Current password incorrect'}), 400
    
    users[user_index]['password'] = bcrypt.hashpw(new_password.encode(), bcrypt.gensalt()).decode()
    save_users(users)
    return jsonify({'message': 'Password changed successfully'})

@app.route('/api/dashboard')
@token_required
def dashboard(current_user):
    role = current_user['role']
    users = load_users()
    
    data = {
        'admin': {'title': 'Admin Dashboard', 'permissions': ['Full System Access', 'User Management', 'System Configuration', 'All Reports'], 'stats': {'totalUsers': len(users), 'activeUsers': len([u for u in users if u['active']])}},
        'user': {'title': 'User Dashboard', 'permissions': ['View Profile', 'Update Profile', 'Basic Reports'], 'stats': {'profileComplete': True}},
        'guest': {'title': 'Guest Dashboard', 'permissions': ['View Public Content', 'Limited Access'], 'stats': {'accessLevel': 'Limited'}}
    }
    
    return jsonify(data.get(role, data['guest']))

if __name__ == '__main__':
    init_users()
    print('Flask server starting...')
    print('Default credentials:')
    print('Admin: admin/admin123') 
    print('User: user/user123')
    print('Guest: guest/guest123')
    app.run(debug=True, port=3000)