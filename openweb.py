from selenium import webdriver
from selenium.webdriver.firefox.options import Options
from selenium.webdriver.common.by import By
from selenium.webdriver.common.keys import Keys
import time

# --- Configuration ---
url = "https://103.186.196.158"
dashboard= "https://103.186.196.158"
username = "AdminGPON"
password = "kush1234"

# --- Firefox Headless Setup (no GUI required) ---
options = Options()
options.headless = True  # set to False if you want to see the browser window

# --- Start the browser ---
driver = webdriver.Firefox(options=options)

try:
    # Go to ONT login page
    driver.get(url)
    time.sleep(2)  # Wait for the page to load

    # --- Locate and fill username and password fields ---
    user_input = driver.find_element(By.ID, "username")  # Adjust if needed
    pass_input = driver.find_element(By.ID, "password")  # Adjust if needed

    user_input.clear()
    user_input.send_keys(username)
    pass_input.clear()
    pass_input.send_keys(password)

    # --- Submit the form (usually a button or pressing Enter) ---
    pass_input.send_keys(Keys.RETURN)
    time.sleep(3)  # Wait for login to process
    # --- Navigate to the dashboard page ---
    driver.get(dashboard)
    time.sleep(2)  # Wait for the dashboard to load

    # --- Fetch data from the dashboard ---
    # Example: Locate an element and extract its text
    try:
        data_element = driver.find_element(By.ID, "WanIp")  # Replace with actual element ID
        fetched_data = data_element.text
        print("Fetched Data:", fetched_data)
    except Exception as e:
        print("Error fetching data:", e)

        # Save fetched data to a .txt file
        with open("D:\\code\\fetched_data.txt", "w") as file:
            file.write(fetched_data)
        print("Fetched data saved to fetched_data.txt")

    # --- Do something after login, e.g., capture a screenshot ---
    print("Login successful. Taking screenshot of dashboard...")
    driver.save_screenshot("dashboard.png")

except Exception as e:
    print("Error:", e)

    # --- Visit another page ---
    driver.get("https://103.186.196.158/login.cgi?out")
    time.sleep(2)  # Wait for the page to load


finally:
    driver.quit()

# --- End of script ---
# This script logs into an ONT device using Firefox in headless mode. 
# It captures a screenshot of the dashboard after logging in.  
