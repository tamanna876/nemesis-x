# ai_service.py
# Simple Anomaly Detection Microservice using Flask and scikit-learn

from flask import Flask, request, jsonify
from sklearn.ensemble import IsolationForest
import numpy as np

app = Flask(__name__)

# Dummy model for demonstration (in-memory, not persistent)
model = IsolationForest(n_estimators=100, contamination=0.1, random_state=42)
trained = False

data_store = []  # Store user activity data for baseline

@app.route('/train', methods=['POST'])
def train():
    global trained
    data = request.json.get('data')
    if not data or not isinstance(data, list):
        return jsonify({'error': 'Invalid data'}), 400
    X = np.array(data)
    model.fit(X)
    trained = True
    return jsonify({'message': 'Model trained', 'samples': len(data)})

@app.route('/predict', methods=['POST'])
def predict():
    if not trained:
        return jsonify({'error': 'Model not trained'}), 400
    sample = request.json.get('sample')
    if not sample or not isinstance(sample, list):
        return jsonify({'error': 'Invalid sample'}), 400
    X = np.array([sample])
    score = model.decision_function(X)[0]
    anomaly = model.predict(X)[0] == -1
    return jsonify({'anomaly': anomaly, 'score': float(score)})

@app.route('/health', methods=['GET'])
def health():
    return jsonify({'status': 'ok'})

if __name__ == '__main__':
    app.run(host='0.0.0.0', port=5001)
