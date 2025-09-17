from selenium import webdriver
import time
from datetime import datetime, time as dtime
from selenium.webdriver.common.by import By
import logging

logging.basicConfig(level=logging.INFO)
driver = webdriver.Chrome()

driver.get("https://www.nepalstock.com/")

# Set the start and end times
start_time = dtime(21, 56, 0)  # 21:56:00
end_time = dtime(22, 57, 0)    # 22:57:00

logging.info(f"Current time: {datetime.now().time()}")
logging.info(f"Start time: {start_time}")
logging.info(f"End time: {end_time}")

while True:
    current_time = datetime.now().time()
    
    # If current time is past end time, break the loop
    if current_time >= end_time:
        logging.info("End time reached, stopping...")
        break
        
    logging.info("Scraping NEPSE index...")
    if current_time >= start_time:
        for _ in range(10):
            driver.refresh()
            time.sleep(2)
            NEPSEINDEX = driver.find_element(By.CLASS_NAME, "index__points--point")
            INCREAMENT = driver.find_element(By.CLASS_NAME, "index__points--change")    
            PERCENTCHANGE = driver.find_element(By.CLASS_NAME, "index__points--changepercent")

            print(NEPSEINDEX.text)
            print(INCREAMENT.text)
            print(PERCENTCHANGE.text)

            time.sleep(1)
        time.sleep(1)
driver.quit()
