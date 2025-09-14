from flask import Flask, request, jsonify
from flask_cors import CORS
import util
import traceback

app = Flask(__name__)
CORS(app)

@app.route('/get_location_names', methods=['GET'])
def get_location_names():
    try:
        locations = util.get_location_names()
        print("Locations retrieved:", locations)  # Debug print
        response = jsonify({
            'locations': locations
        })
        response.headers.add('Access-Control-Allow-Origin', '*')
        return response
    except Exception as e:
        print("Error in get_location_names:", str(e))
        print(traceback.format_exc())
        return jsonify({'error': str(e)}), 500

@app.route('/predict_home_price', methods=['POST'])
def predict_home_price():
    try:
        # Read JSON body
        data = request.get_json()
        if not data:
            return jsonify({'error': 'Invalid JSON data'}), 400

        # Validate fields
        required_fields = ['location', 'total_sqft', 'bhk', 'bath']
        missing_fields = [field for field in required_fields if field not in data]
        if missing_fields:
            return jsonify({
                'error': f'Missing required fields: {", ".join(missing_fields)}'
            }), 400

        # Extract values
        total_sqft = float(data['total_sqft'])
        location = data['location']
        bhk = int(data['bhk'])
        bath = int(data['bath'])

        # Predict price
        estimated_price = util.get_estimated_price(location, total_sqft, bhk, bath)

        response = jsonify({
            'estimated_price': estimated_price,
            'location': location,
            'total_sqft': total_sqft,
            'bhk': bhk,
            'bath': bath
        })
        response.headers.add('Access-Control-Allow-Origin', '*')
        return response

    except ValueError:
        return jsonify({'error': 'Invalid input values. Please check numbers.'}), 400
    except Exception as e:
        print("Error in predict_home_price:", str(e))
        print(traceback.format_exc())
        return jsonify({'error': str(e)}), 500

if __name__ == "__main__":
    print("Starting Python Flask server...")
    print("Loading saved artifacts...")
    util.load_saved_artifacts()
    print("Artifacts loaded successfully!")
    print("Available locations:", util.get_location_names())
    app.run(debug=True)
