from selenium import webdriver
import time
from selenium.webdriver.common.by import By

options = webdriver.ChromeOptions()
#options.add_argument('--ignore-certificate-errors')
driver = webdriver.Chrome(options=options)
# Navigate to a webpage
driver.get("https://www.nepalstock.com/")
time.sleep(2)  # Wait for the page to load

# For example, find an element and print its text

for _ in range(10):
    USERNAME = driver.find_element(By.CLASS_NAME, value="index__points--point")
    print(USERNAME.text)
    driver.refresh()  # Refresh the page to ensure all elements are loaded
    time.sleep(2)  # Wait for the page to reload

# PASSWORD = driver.find_element(By.ID, "password")
# PASSWORD.send_keys("ALC#FGU")

# LOGIN = driver.find_element(By.ID, "loginBT")
# LOGIN.click()
time.sleep(10)  # Wait for the login to complete
# Keep the browser open
#input("Press Enter to close the browser...")
driver.quit()  
