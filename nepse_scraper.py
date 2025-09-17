from selenium import webdriver
from selenium.webdriver.common.by import By
from selenium.webdriver.chrome.service import Service
from selenium.webdriver.chrome.options import Options
from selenium.webdriver.support.ui import WebDriverWait
from selenium.webdriver.support import expected_conditions as EC
from webdriver_manager.chrome import ChromeDriverManager
import pandas as pd
import time

def setup_driver():
    """Set up and return a Chrome WebDriver instance."""
    chrome_options = Options()
    chrome_options.add_argument("--gui")  # Run in headless mode
    chrome_options.add_argument("--no-sandbox")
    chrome_options.add_argument("--disable-dev-shm-usage")
    
    # Initialize the WebDriver
    driver = webdriver.Chrome(service=Service(ChromeDriverManager().install()), 
                             options=chrome_options)
    return driver

def scrape_nepse_data():
    """Scrape live market data from Nepal Stock Exchange."""
    url = "https://www.nepalstock.com/live-market"
    driver = None
    
    try:
        print("Setting up WebDriver...")
        driver = setup_driver()
        driver.get(url)
        
        print("Waiting for the table to load...")
        # Wait for the table to be present (adjust timeout as needed)
        table = WebDriverWait(driver, 30).until(
            EC.presence_of_element_located((By.CLASS_NAME, "table"))
        )
        
        # Give some time for JavaScript to load the data
        time.sleep(5)
        
        print("Extracting data...")
        # Find all rows in the table
        rows = table.find_elements(By.TAG_NAME, "tr")
        
        # Extract headers
        headers = [header.text for header in rows[0].find_elements(By.TAG_NAME, "th")]
        
        # Extract data rows
        data = []
        for row in rows[1:]:  # Skip header row
            cols = row.find_elements(By.TAG_NAME, "td")
            if cols:  # Only process rows with data
                data.append([col.text for col in cols])
        
        # Create a DataFrame
        df = pd.DataFrame(data, columns=headers)
        
        # Save to CSV
        timestamp = pd.Timestamp.now().strftime('%Y%m%d_%H%M%S')
        filename = f'nepse_market_data_{timestamp}.csv'
        df.to_csv(filename, index=False)
        print(f"Data successfully saved to {filename}")
        
        return df
        
    except Exception as e:
        print(f"An error occurred: {str(e)}")
        return None
        
    finally:
        if driver:
            driver.quit()
            print("WebDriver closed.")

if __name__ == "__main__":
    print("Starting Nepal Stock Exchange data scraper...")
    data = scrape_nepse_data()
    if data is not None:
        print("\nFirst few rows of the scraped data:")
        print(data.head())
    print("Scraping completed!")
