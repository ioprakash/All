import requests
from bs4 import BeautifulSoup
import pandas as pd
from datetime import datetime

def fetch_nepse_data():
    """Fetch live market data from Nepal Stock Exchange."""
    url = "https://www.nepalstock.com/live-market"
    headers = {
        'User-Agent': 'Mozilla/5.0 (Windows NT 10.0; Win64; x64) AppleWebKit/537.36 (KHTML, like Gecko) Chrome/91.0.4472.124 Safari/537.36'
    }
    
    try:
        print("Fetching data from Nepal Stock Exchange...")
        response = requests.get(url, headers=headers, timeout=30)
        response.raise_for_status()
        
        # Save the response for debugging
        with open('nepse_page.html', 'w', encoding='utf-8') as f:
            f.write(response.text)
        
        print("Parsing the response...")
        soup = BeautifulSoup(response.text, 'html.parser')
        
        # Find the table - adjust the selector based on the actual page structure
        table = soup.find('table', {'class': 'table'})
        
        if not table:
            print("Could not find the data table. Check 'nepse_page.html' for debugging.")
            return None
            
        # Extract headers
        headers = [th.text.strip() for th in table.find_all('th')]
        
        # Extract rows
        data = []
        for row in table.find_all('tr')[1:]:  # Skip header row
            cols = [td.text.strip() for td in row.find_all('td')]
            if cols:
                data.append(cols)
        
        # Create DataFrame
        df = pd.DataFrame(data, columns=headers)
        
        # Save to CSV
        timestamp = datetime.now().strftime('%Y%m%d_%H%M%S')
        filename = f'nepse_data_{timestamp}.csv'
        df.to_csv(filename, index=False)
        print(f"Data successfully saved to {filename}")
        
        return df.head()  # Return first few rows for preview
        
    except requests.RequestException as e:
        print(f"Error fetching data: {str(e)}")
        return None

if __name__ == "__main__":
    data = fetch_nepse_data()
    if data is not None:
        print("\nFirst few rows of the scraped data:")
        print(data)
