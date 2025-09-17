from selenium import webdriver
import time
from selenium.webdriver.common.by import By

options = webdriver.ChromeOptions()
options.add_argument('--ignore-certificate-errors')
driver = webdriver.Chrome(options=options)
# Navigate to a webpage
driver.get("http://10.48.61.125:8080/")
time.sleep(2)  # Wait for the page to load

# For example, find an element and print its text
USERNAME = driver.find_element(By.ID, value="username")
USERNAME.send_keys("AdminGPON")

PASSWORD = driver.find_element(By.ID, "password")
PASSWORD.send_keys("ALC#FGU")

LOGIN = driver.find_element(By.ID, "loginBT")
LOGIN.click()
time.sleep(10)  # Wait for the login to complete
# Keep the browser open
#input("Press Enter to close the browser...")
driver.quit()  
