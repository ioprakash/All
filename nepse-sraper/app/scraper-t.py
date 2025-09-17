from selenium import webdriver
from selenium.webdriver.chrome.options import Options
from selenium.webdriver.chrome.service import Service
from webdriver_manager.chrome import ChromeDriverManager
from selenium.webdriver.common.by import By
from selenium.webdriver.support.ui import WebDriverWait
from selenium.webdriver.support import expected_conditions as EC
from datetime import datetime
import time 

def configure_chrome_options():
    chrome_options = Options()
    chrome_options.add_argument('--headless')  # Use new headless mode
    chrome_options.add_argument('--no-sandbox')
    chrome_options.add_argument('--disable-dev-shm-usage')
    chrome_options.add_argument('--disable-gpu')
    chrome_options.add_argument('--window-size=1920,1080')
    chrome_options.add_argument('--disable-extensions')
    chrome_options.add_argument('--disable-software-rasterizer')
    return chrome_options

def setup_driver():
    try:
        service = Service(ChromeDriverManager().install())
        driver = webdriver.Chrome(service=service, options=configure_chrome_options())
        driver.set_page_load_timeout(30)
        return driver
    except Exception as e:
        print(f"Error setting up Chrome driver: {str(e)}")
        return None

def scrape_nepse_index():
    driver = setup_driver()
    if not driver:
        print("Failed to initialize WebDriver")
        return None
        
    try:
        print("Loading NEPSE website...")
        driver.get("https://www.nepalstock.com/")
        
        print("Waiting for elements to load...")
        wait = WebDriverWait(driver, 20)
        
        # Wait for the main container to be present
        wait.until(EC.presence_of_element_located(
            (By.CLASS_NAME, 'index__points--number')))
        
        # Get the index value
        index_element = wait.until(EC.visibility_of_element_located(
            (By.CLASS_NAME, 'index__points--point')))
        
        # Get the change container
        change_container = wait.until(EC.visibility_of_element_located(
            (By.CLASS_NAME, 'index__points--index')))
        
        change_element = change_container.find_element(
            By.CLASS_NAME, 'index__points--change')
        percent_element = change_container.find_element(
            By.CLASS_NAME, 'index__points--changepercent')
        
        data = {
            'index': index_element.text.strip(),
            'change': change_element.text.strip(),
            'percent_change': percent_element.text.strip(),
            'timestamp': datetime.now().strftime('%Y-%m-%d %H:%M:%S')
        }
        
        print("Successfully scraped data:", data)
        return data
        
    except Exception as e:
        print(f"Error during scraping: {str(e)}")
        # Take a screenshot for debugging
        try:
            driver.save_screenshot('error_screenshot.png')
            print("Screenshot saved as error_screenshot.png")
        except:
            print("Could not save screenshot")
        return None
    finally:
        if 'driver' in locals():
            driver.quit()

if __name__ == "__main__":
    result = scrape_nepse_index()
    if result:
        print("\nNEPSE Index Data:")
        print(f"Index: {result['index']}")
        print(f"Change: {result['change']}")
        print(f"Percent Change: {result['percent_change']}")
        print(f"Time: {result['timestamp']}")