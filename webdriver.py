from selenium import webdriver
from selenium.webdriver.common.by import By
from selenium.webdriver.support.ui import WebDriverWait
from selenium.webdriver.support import expected_conditions as EC
from selenium.webdriver.common.keys import Keys
import time

# === Configuration ===
URL = "http://103.186.197.55:8080/"
USERNAME = "AdminGPON"
PASSWORD = "ALC#FGU"

# === Initialize Browser ===
options = webdriver.ChromeOptions()
options.add_argument("--headless")  # Remove if you want to see browser
driver = webdriver.Chrome(options=options)

try:
    # --- Step 1: Load Login Page ---
    driver.get(URL)
    WebDriverWait(driver, 10).until(EC.presence_of_element_located((By.ID, "username")))

    # --- Step 2: Authenticate ---
    driver.find_element(By.ID, "username").send_keys(USERNAME)
    driver.find_element(By.ID, "password").send_keys(PASSWORD)
    # --- Submit the form (usually a button or pressing Enter) ---
    
    pass_input.send_keys(Keys.RETURN)
    time.sleep(3)  # Wait for login to process

    WebDriverWait(driver, 10).until(EC.url_changes(URL))

    # --- Step 3: Navigate to Wi‑Fi Settings Page ---
    driver.get(URL + "html/wlanbasic2g.asp")
    WebDriverWait(driver, 10).until(EC.presence_of_element_located((By.ID, "wlSsid")))

    # === Pull Data ===
    ssid_element = driver.find_element(By.ID, "wlSsid")
    current_ssid = ssid_element.get_attribute("value")
    print("✅ Current SSID:", current_ssid)

    # === Push Data: Change SSID ===
    new_ssid = "YourNewSSID"
    ssid_element.clear()
    ssid_element.send_keys(new_ssid)
    driver.find_element(By.ID, "saveBtn").click()
    WebDriverWait(driver, 10).until(EC.text_to_be_present_in_element_value((By.ID, "wlSsid"), new_ssid))
    print("✅ SSID successfully changed to:", new_ssid)

finally:
    driver.quit()
