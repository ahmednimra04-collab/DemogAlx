from flask import Flask, jsonify
from flask_cors import CORS
import sqlite3

app = Flask(__name__)
CORS(app)

def get_db_connection():
    conn = sqlite3.connect('predictions.db')
    conn.row_factory = sqlite3.Row
    return conn

@app.route('/api/predictions/aggregated', methods=['GET'])
def get_aggregated_predictions():
    conn = get_db_connection()
    cursor = conn.cursor()
    cursor.execute('''
        SELECT 
            gender, 
            COUNT(*) as count, 
            CASE 
                WHEN age BETWEEN 0 AND 10 THEN '0-10'
                WHEN age BETWEEN 11 AND 20 THEN '11-20'
                WHEN age BETWEEN 21 AND 30 THEN '21-30'
                WHEN age BETWEEN 31 AND 40 THEN '31-40'
                WHEN age BETWEEN 41 AND 50 THEN '41-50'
                WHEN age BETWEEN 51 AND 60 THEN '51-60'
                ELSE '61+' 
            END as age_range 
        FROM predictions 
        GROUP BY gender, age_range
    ''')
    rows = cursor.fetchall()
    conn.close()

    aggregated_predictions = {}
    for row in rows:
        gender = row['gender']
        age_range = row['age_range']
        count = row['count']

        if gender not in aggregated_predictions:
            aggregated_predictions[gender] = {}

        if age_range not in aggregated_predictions[gender]:
            aggregated_predictions[gender][age_range] = 0

        aggregated_predictions[gender][age_range] += count

    return jsonify(aggregated_predictions)

if __name__ == '__main__':
    app.run(debug=True)

    