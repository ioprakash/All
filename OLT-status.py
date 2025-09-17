from flask import Flask, render_template, request
import subprocess

app = Flask(__name__)

@app.route('/')
def index():
    return render_template('index.html')

@app.route('/fetch_data', methods=['POST'])
def fetch_data():
    command = request.form['command']
    output = subprocess.check_output(command, shell=True)
    return output

if __name__ == '__main__':
    app.run()