import sqlite3
from datetime import datetime
from selenium import webdriver
from selenium.webdriver.chrome.options import Options
from selenium.webdriver.chrome.service import Service
from selenium.webdriver.common.by import By
from selenium.webdriver.support.ui import WebDriverWait
from selenium.webdriver.support import expected_conditions as EC
import os
import time

def setup_database():
    """Initialize the database with robust error handling"""
    try:
        # Ensure data directory exists with correct permissions
        os.makedirs('/data', exist_ok=True)
        os.chmod('/data', 0o777)
        
        conn = sqlite3.connect('/data/nepse_data.db')
        # Set timeout for database operations
        conn.execute("PRAGMA busy_timeout = 5000")
        
        cursor = conn.cursor()
        
        # Simple table creation with error handling
        cursor.execute('''
        CREATE TABLE IF NOT EXISTS nepse_index (
            id INTEGER PRIMARY KEY AUTOINCREMENT,
            index_value TEXT,
            change_value TEXT,
            percent_change TEXT,
            timestamp TEXT
        )
        ''')
        conn.commit()
        return conn
        
    except Exception as e:
        print(f"Database initialization failed: {str(e)}")
        raise

def save_to_database(conn, data):
    """Save data with transaction handling"""
    try:
        cursor = conn.cursor()
        cursor.execute('BEGIN TRANSACTION')
        cursor.execute('''
        INSERT INTO nepse_index 
        (index_value, change_value, percent_change, timestamp)
        VALUES (?, ?, ?, ?)
        ''', (data['index'], data['change'], data['percent_change'], 
             data['timestamp']))
        conn.commit()
    except sqlite3.Error as e:
        conn.rollback()
        print(f"Database save failed: {str(e)}")
    except Exception as e:
        conn.rollback()
        print(f"Unexpected error: {str(e)}")

def configure_chrome_options():
    """Configure Chrome options for Raspberry Pi"""
    chrome_options = Options()
    chrome_options.add_argument('--gui')
    chrome_options.add_argument('--no-sandbox')
    chrome_options.add_argument('--disable-dev-shm-usage')
    chrome_options.add_argument('--window-size=1920,1080')
    chrome_options.binary_location = "/usr/bin/chromium"
    return chrome_options

def scrape_nepse_index():
    """Scrape NEPSE index data with robust error handling"""
    chrome_options = configure_chrome_options()
    service = Service(executable_path='/usr/bin/chromedriver')
    
    try:
        driver = webdriver.Chrome(service=service, options=chrome_options)
        driver.get("https://www.nepalstock.com/")
        
        wait = WebDriverWait(driver, 30)
        index_element = wait.until(
            EC.presence_of_element_located((By.CLASS_NAME, 'index__points--point')))
        
        change_container = wait.until(
            EC.presence_of_element_located((By.CLASS_NAME, 'index__points--index')))
        
        return {
            'index': index_element.text.strip(),
            'change': change_container.find_element(
                By.CLASS_NAME, 'index__points--change').text.strip(),
            'percent_change': change_container.find_element(
                By.CLASS_NAME, 'index__points--changepercent').text.strip(),
            'timestamp': datetime.now().strftime('%Y-%m-%d %H:%M:%S')
        }
    except Exception as e:
        print(f"Scraping failed: {str(e)}")
        return None
    finally:
        if 'driver' in locals():
            driver.quit()

def main():
    """Main execution with comprehensive error handling"""
    print("Starting NEPSE scraper...")
    conn = None
    try:
        conn = setup_database()
        data = scrape_nepse_index()
        
        if data:
            save_to_database(conn, data)
            print(f"Successfully saved: {data['index']} ({data['percent_change']})")
        else:
            print("Warning: No data received from scraper")
            
    except Exception as e:
        print(f"Critical error: {str(e)}")
    finally:
        if conn:
            conn.close()

if __name__ == "__main__":
    main()