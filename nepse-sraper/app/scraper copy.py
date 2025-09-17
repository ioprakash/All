import os
import time
import sqlite3
from datetime import datetime
from dotenv import load_dotenv
from selenium import webdriver
from selenium.webdriver.chrome.options import Options
from selenium.webdriver.chrome.service import Service
from selenium.webdriver.common.by import By

# Load environment variables
load_dotenv()

# Database functions
def setup_database():
    """Initialize the database and return a connection"""
    # Connect to SQLite database (will create if doesn't exist)
    conn = sqlite3.connect('/data/nepse_data.db')
    cursor = conn.cursor()
    
    # Create table if not exists
    cursor.execute('''
    CREATE TABLE IF NOT EXISTS nepse_index (
        id INTEGER PRIMARY KEY AUTOINCREMENT,
        index_value TEXT,
        change_value TEXT,
        Percent_value TEXT,
        timestamp DATETIME
    )
    ''')
    
    conn.commit()
    return conn

def save_to_database(conn, data):
    """Save scraped data to database"""
    cursor = conn.cursor()
    cursor.execute('''
    INSERT INTO nepse_index (index_value, change_value, Percent_value, timestamp)
    VALUES (?, ?, ?, ?)
    ''', (data['index'], data['change'], data['Percent_value'], data['timestamp']))
    conn.commit()

# Rest of your existing scraper code...
def configure_chrome_options():
    chrome_options = Options()
    chrome_options.add_argument("--headless")
    chrome_options.add_argument("--no-sandbox")
    chrome_options.add_argument("--disable-dev-shm-usage")
    chrome_options.add_argument("--disable-gpu")
    chrome_options.add_argument("--window-size=1920,1080")
    chrome_options.binary_location = "/usr/bin/chromium"
    return chrome_options

def scrape_nepse_index():
    chrome_options = configure_chrome_options()
    service = Service(executable_path='/usr/bin/chromedriver')
    driver = webdriver.Chrome(service=service, options=chrome_options)
    
    try:
        driver.get("https://www.nepalstock.com/")
        time.sleep(10)
        
        # Use Selenium to find elements
        index_element = driver.find_element(By.CLASS_NAME, 'index__points--point')
        change_element = driver.find_element(By.CLASS_NAME, 'index__points--change')
        Percent_element = driver.find_element(By.CLASS_NAME, 'index__points--changepercent')
        
        index_value = index_element.text.strip()
        change_value = change_element.text.strip()
        Percent_value = Percent_element.text.strip()
        
        return {
            'index': index_value,
            'change': change_value,
            'Percent_value': Percent_value,
            'timestamp': datetime.now().strftime('%Y-%m-%d %H:%M:%S')
        }
    except Exception as e:
        print(f"Error during scraping: {str(e)}")
        return None
    finally:
        driver.quit()

def main():
    print("Starting NEPSE scraper...")
    conn = setup_database()
    
    data = scrape_nepse_index()
    if data:
        save_to_database(conn, data)
        print("Data saved successfully:", data)
    
    conn.close()

if __name__ == "__main__":
    main()
