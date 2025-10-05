import requests
import pandas as pd
import numpy as np
from datetime import datetime
from scipy.stats import norm

class NASAPowerAPI:
    BASE_URL = "https://power.larc.nasa.gov/api/temporal/daily/point"
    PARAMS = {
        'temperature': 'T2M', # Temperature at 2m (Celsius)
        'precipitation': 'PRECTOTCORR', # Precipitation (mm/day)
        'wind_speed': 'WS10M', # Wind Speed at 10m (m/s)
        'humidity': 'RH2M' # Relative Humidity at 2m (%)
    }
    UNITS = {
        'temperature': '°C',
        'precipitation': 'mm/day',
        'wind_speed': 'm/s',
        'humidity': '%'
    }

    def __init__(self):
        pass

    def fetch_data(self, lat, lon, start_year, end_year, variables):
        """Fetch daily weather data from NASA POWER API."""
        params = {
            "parameters": ",".join([self.PARAMS[v] for v in variables if v in self.PARAMS]),
            "community": "RE", # Renewable Energy
            "longitude": lon,
            "latitude": lat,
            "start": f"{start_year}0101",
            "end": f"{end_year}1231",
            "format": "JSON" # Request JSON format
        }

        response = requests.get(self.BASE_URL, params=params)
        response.raise_for_status() # Raise an exception for bad status codes

        data = response.json()
        # Parse the JSON response structure (this might need adjustment based on actual API response)
        # Example structure: data['properties']['parameter']['T2M'] is a list
        parsed_data = {}
        for var in variables:
            if var in self.PARAMS:
                api_param = self.PARAMS[var]
                if 'properties' in data and 'parameter' in data['properties'] and api_param in data['properties']['parameter']:
                    values = data['properties']['parameter'][api_param]
                    # Create a date range for the fetched period
                    date_range = pd.date_range(start=f"{start_year}-01-01", end=f"{end_year}-12-31", freq='D')
                    # Create DataFrame, handling potential missing values (-999)
                    df = pd.DataFrame({'date': date_range, 'value': values})
                    df['value'] = pd.to_numeric(df['value'], errors='coerce') # Convert to numeric, set errors to NaN
                    df = df.dropna() # Drop rows with NaN (missing values)
                    df['day_of_year'] = df['date'].dt.dayofyear
                    parsed_data[var] = df[['day_of_year', 'value']].rename(columns={'value': var})
                else:
                    print(f"Warning: Parameter {api_param} not found in NASA API response for {var}")
                    parsed_data[var] = pd.DataFrame(columns=['day_of_year', 'value']) # Empty DataFrame
            else:
                print(f"Warning: Variable {var} not mapped in NASA API parameters.")
                parsed_data[var] = pd.DataFrame(columns=['day_of_year', 'value']) # Empty DataFrame

        return parsed_data


    def compute_day_of_year_statistics(self, data, variables):
        """Compute statistics (mean, std, percentiles) for each day of year."""
        stats = {}
        for var in variables:
            if var in data and not data[var].empty:
                var_data = data[var]
                day_stats = {}
                for doy in range(1, 367): # Day 1 to 366 (leap year)
                    doy_values = var_data[var_data['day_of_year'] == doy][var]
                    if not doy_values.empty:
                        values = doy_values.values
                        day_stats[doy] = {
                            'mean': float(np.mean(values)),
                            'std': float(np.std(values)),
                            'p10': float(np.percentile(values, 10)),
                            'p90': float(np.percentile(values, 90)),
                            'min': float(np.min(values)),
                            'max': float(np.max(values)),
                            'count': int(len(values)),
                            'unit': self.UNITS.get(var, 'unknown') # Get unit
                        }
                    else:
                        # Handle days with no data (e.g., leap day might be missing in non-leap years)
                        day_stats[doy] = {
                            'mean': 0.0, 'std': 0.0, 'p10': 0.0, 'p90': 0.0,
                            'min': 0.0, 'max': 0.0, 'count': 0, 'unit': self.UNITS.get(var, 'unknown')
                        }
                stats[var] = day_stats
            else:
                print(f"Warning: No data available for variable {var} to compute statistics.")
                stats[var] = {} # Return empty dict for this var
        return stats


    def get_stats_for_day(self, lat, lon, day_of_year, variables):
        """Main interface to get statistics for a specific day of year."""
        # Fetch data for a reasonable historical range (e.g., last 24 years available)
        start_year = 2000
        end_year = 2024 # Or datetime.now().year - 1
        print(f"  -> Fetching NASA data from {start_year} to {end_year} for ({lat}, {lon})")
        try:
            raw_data = self.fetch_data(lat, lon, start_year, end_year, variables)
            all_stats = self.compute_day_of_year_statistics(raw_data, variables)
            # Return the specific day's stats for requested variables
            results = []
            for var in variables:
                if var in all_stats and day_of_year in all_stats[var]:
                    stat = all_stats[var][day_of_year].copy()
                    stat['variable_type'] = var
                    results.append(stat)
                else:
                    print(f"Warning: Stats for {var} on day {day_of_year} not found in NASA data.")
                    # Optionally return a default/error object
                    # results.append({'variable_type': var, 'error': 'Stats not found'})
            return results
        except requests.exceptions.RequestException as e:
            print(f"  -> Error calling NASA API: {e}")
            return None # Indicate failure
        except Exception as e:
            print(f"  -> Error processing NASA data: {e}")
            return None # Indicate failure
