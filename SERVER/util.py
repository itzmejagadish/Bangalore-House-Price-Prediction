import json
import pickle
import numpy as np
import pandas as pd

__locations = None
__data_columns = None
__model = None

def find_closest_match(location, locations):
    # Normalize the input location
    location = location.lower().strip()
    location = location.replace('pahse', 'phase')  # Fix common misspelling
    
    # Create a clean version for matching
    def clean_text(text):
        return text.lower().strip()
    
    # First try exact match
    for loc in locations:
        if clean_text(loc) == location:
            return loc
    
    # Try with "phase" standardization
    location_with_space = location.replace('phase', 'phase ')
    for loc in locations:
        if clean_text(loc) == location_with_space:
            return loc
            
    # Try partial match
    for loc in locations:
        if location in clean_text(loc):
            return loc
            
    return None

def get_estimated_price(location,sqft,bhk,bath):
    global __model, __data_columns
    if __model is None:
        load_saved_artifacts()
    
    # Find the closest matching location
    matching_location = find_closest_match(location, __data_columns[3:])
    
    # Create a pandas DataFrame with feature names
    x = pd.DataFrame([[0] * len(__data_columns)], columns=__data_columns)
    x.iloc[0, 0] = sqft
    x.iloc[0, 1] = bath
    x.iloc[0, 2] = bhk

    if matching_location:
        loc_index = __data_columns.index(matching_location)
        x.iloc[0, loc_index] = 1
    else:
        print(f"Warning: Location '{location}' not found in database. Using base price prediction.")

    return round(__model.predict(x)[0],2)

def get_location_names():
    return __locations

def load_saved_artifacts():
    print("loading saved artifacts.....start")
    global __data_columns
    global __locations
    global __model

    import os
    current_dir = os.path.dirname(os.path.abspath(__file__))
    columns_file = os.path.join(current_dir, "artifacts", "columns.json")
    model_file = os.path.join(current_dir, "artifacts", "banglore_home_prices_model.pickle")
    
    with open(model_file, 'rb') as f:
        __model = pickle.load(f)
        if hasattr(__model, 'feature_names_in_'):
            __data_columns = list(__model.feature_names_in_)
        else:
            # If model doesn't have feature names, load from columns.json
            with open(columns_file, 'r') as f:
                __data_columns = json.load(f)['data_columns']
        __locations = __data_columns[3:]
    print('loading saved artifacts......done')

if __name__=='__main__':
    load_saved_artifacts()
    print(get_location_names())
    print("\nTesting with various location formats:")
    print( get_estimated_price('Ejipura',1000,2,2))
   