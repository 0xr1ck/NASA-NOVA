import json
import os
import numpy as np
from .nasa_api import NASAPowerAPI # Import the NASA API handler

# Load mock data once when the module is loaded
MOCK_DATA_PATH = os.path.join(os.path.dirname(__file__), '..', 'data', 'mock_weather_stats.json')
_mock_data = None

def load_mock_data():
    global _mock_data
    if _mock_data is None:
        with open(MOCK_DATA_PATH, 'r') as f:
            _mock_data = json.load(f)
    return _mock_data


# Simple cache for NASA data (consider using a proper cache like Redis for production)
_nasa_cache = {}

def get_weather_stats(lat, lon, day_of_year, variables, use_nasa=True):
    """Fetch weather statistics for a given location, day, and variables."""
    if use_nasa:
        print(f"Attempting to fetch NASA POWER data for ({lat}, {lon}) on day {day_of_year}...")
        try:
            cache_key = f"{lat:.2f},{lon:.2f}"
            cached_day_data = _nasa_cache.get(cache_key, {}).get(day_of_year)

            if cached_day_data:
                print(f"Using cached NASA data for ({lat}, {lon}) on day {day_of_year}")
                # Filter cached results based on requested variables
                filtered_results = []
                for var in variables:
                    if var in cached_day_data:
                        stat = cached_day_data[var].copy()
                        stat['variable_type'] = var
                        filtered_results.append(stat)
                return filtered_results

            # If not cached, fetch from NASA API
            api = NASAPowerAPI()
            # Fetch and compute stats for the specific day and variables
            # This is where the NASA API call happens
            nasa_stats = api.get_stats_for_day(lat, lon, day_of_year, variables)

            if nasa_stats:
                # Cache the fetched data for this location and day
                if cache_key not in _nasa_cache:
                    _nasa_cache[cache_key] = {}
                _nasa_cache[cache_key][day_of_year] = {stat['variable_type']: stat for stat in nasa_stats}
                print(f"Cached NASA data for ({lat}, {lon}) on day {day_of_year}")
                return nasa_stats
            else:
                print(f"No data returned from NASA API for ({lat}, {lon}) on day {day_of_year}")

        except Exception as e:
            print(f"Error fetching NASA data: {e}. Falling back to mock data.")
            # Optionally log the error more formally

    # Fallback to mock data if NASA fetch fails or is disabled
    print(f"Using mock data for ({lat}, {lon}) on day {day_of_year}")
    data = load_mock_data()

    # Round to nearest 0.5 degree grid cell (simplified for prototype)
    grid_lat = round(lat * 2) / 2
    grid_lon = round(lon * 2) / 2
    grid_key = f"{grid_lat},{grid_lon}"

    # Get cell data, fallback to 'default' if specific location not found
    cell_data = data.get(grid_key, data.get('default', {}))

    # Get day data - try exact day, then nearest available day, then fallback to day 180
    day_str = str(day_of_year)
    if day_str not in cell_data:
        available_days = [int(d) for d in cell_data.keys() if d.isdigit()] # Filter for numeric day keys
        if available_days:
            nearest_day = min(available_days, key=lambda x: abs(x - day_of_year))
            day_str = str(nearest_day)
            print(f"  -> Mock: Using stats for nearest day {nearest_day} instead of {day_of_year}")
        else:
            day_str = '180' # Fallback day
            print(f"  -> Mock: Using stats for fallback day {day_str}")

    day_data = cell_data.get(day_str, {})

    results = []
    for var in variables:
        if var in day_data:
            stat = day_data[var].copy()
            stat['variable_type'] = var
            results.append(stat)
        else:
            # If variable not found for this day/location, skip or add default/error
            print(f"Warning: Variable '{var}' not found in mock data for ({grid_lat}, {grid_lon}) on day {day_str}")

    return results
