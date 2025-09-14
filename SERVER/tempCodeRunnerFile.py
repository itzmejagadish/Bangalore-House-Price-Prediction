from flask import Flask, request, jsonify
import util
import traceback

app = Flask(__name__)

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
        print("Error in get_location_names:", str(e))  # Debug print
        print(traceback.format_exc())  # Print full error traceback
        return jsonify({'error': str(e)}), 500

@app.route('/predict_home_price', methods=['POST'])
def predict_home_price():
    total_sqft = float(request.form['total_sqft'])
    location = request.form['location']  # Fixed: form access syntax
    bhk = int(request.form['bhk'])
    bath = int(request.form['bath'])

    response = jsonify({
        'estimated_price': util.get_estimated_price(location, total_sqft, bhk, bath)
    })

    response.headers.add('Access-Control-Allow-Origin','*')
    return response

if __name__ == "__main__":
    print("Starting Python Flask server...")
    print("Loading saved artifacts...")
    util.load_saved_artifacts()  # Load artifacts at startup
    print("Artifacts loaded successfully!")
    print("Available locations:", util.get_location_names())  # Debug print
    app.run(debug=True)
