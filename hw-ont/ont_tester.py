import os
import time
import pandas as pd
from datetime import datetime
from selenium import webdriver
from selenium.webdriver.common.by import By
from selenium.webdriver.chrome.service import Service
from selenium.webdriver.support.ui import WebDriverWait
from selenium.webdriver.support import expected_conditions as EC
from webdriver_manager.chrome import ChromeDriverManager
from selenium.webdriver.chrome.options import Options
from selenium.common.exceptions import TimeoutException, NoSuchElementException

class ONTTester:
    def __init__(self):
        self.driver = None
        self.results = {
            "Date and time": datetime.now().strftime("%Y-%m-%d %H:%M:%S"),
            "DeviceName": "",
            "SN": "",
            "SoftwareVersion": "",
            "HV": "",
            "MacAddress": "",
            "RX_Power_Raw": "",
            "O_Voltage": "",
            "TX_Power_Raw": "",
            "Working_Temp": "",
            "OpticalPowerStatus": "",
            "WifiStatus_2": "",
            "WifiStatus_2Nego": "",
            "TrimmedText2": "",
            "SignalStrength2": "",
            "RadioType2": "",
            "WifiStatus_5": "",
            "WifiStatus_5Nego": "",
            "TrimmedText5": "",
            "SignalStrength5": "",
            "RadioType5": "",
            "Physical_inspection": "",
            "OntPowerOn": "",
            "OntAccessViaLan": "",
            "CPU_Use": "",
            "Memory_use": "",
            "Comment": "Scrap",
            "TestedBy": "Automated"
        }

    def initialize_driver(self):
        try:
            chrome_options = Options()
            chrome_options.add_argument("--start-maximized")
            chrome_options.add_argument("--disable-notifications")
            chrome_options.add_experimental_option('excludeSwitches', ['enable-logging'])
            
            service = Service(ChromeDriverManager().install())
            self.driver = webdriver.Chrome(service=service, options=chrome_options)
            self.driver.implicitly_wait(10)
            return True
        except Exception as e:
            print(f"Failed to initialize WebDriver: {str(e)}")
            return False

    def login(self, username, password, url="http://192.168.100.1"):
        try:
            self.driver.get(url)
            
            # First login attempt
            WebDriverWait(self.driver, 10).until(
                EC.presence_of_element_located((By.ID, "txt_Username"))
            ).send_keys(username)
            
            self.driver.find_element(By.ID, "txt_Password").send_keys(password)
            self.driver.find_element(By.XPATH, "//input[@type='submit' and @value='Log In']").click()
            
            # Check if login failed
            time.sleep(2)
            if "Please try again" in self.driver.page_source:
                print("First login failed, trying alternate credentials...")
                self.driver.find_element(By.ID, "txt_Username").clear()
                self.driver.find_element(By.ID, "txt_Username").send_keys("cgnet")
                self.driver.find_element(By.ID, "txt_Password").clear()
                self.driver.find_element(By.ID, "txt_Password").send_keys("Sp33d@123")  # Replace with actual password
                self.driver.find_element(By.XPATH, "//input[@type='submit' and @value='Log In']").click()
            
            return True
            
        except Exception as e:
            print(f"Login failed: {str(e)}")
            return False

    def get_device_info(self):
        try:
            # Navigate to device info page and extract data
            self.driver.get("http://192.168.100.1/html/ssmp/deviceinfo/deviceinfo.asp")
            
            # Example selectors - adjust according to actual page structure
            self.results["DeviceName"] = self.safe_get_text("//div[contains(text(),'Device Name')]/following-sibling::div")
            self.results["SN"] = self.safe_get_text("//div[contains(text(),'Serial Number')]/following-sibling::div")
            self.results["SoftwareVersion"] = self.safe_get_text("//div[contains(text(),'Software Version')]/following-sibling::div")
            
            # Get optical power status
            self.get_optical_power_status()
            
            # Get WiFi status
            self.get_wifi_status()
            
            # Get system status
            self.get_system_status()
            
            return True
            
        except Exception as e:
            print(f"Error getting device info: {str(e)}")
            return False

    def get_optical_power_status(self):
        try:
            self.driver.get("http://192.168.100.1/html/ssmp/deviceinfo/opticalinfo.asp")
            # Extract optical power values
            self.results["RX_Power_Raw"] = self.safe_get_text("//td[contains(text(),'RX Power')]/following-sibling::td")
            self.results["TX_Power_Raw"] = self.safe_get_text("//td[contains(text(),'TX Power')]/following-sibling::td")
            
            # Set status based on power levels
            rx_power = float(self.results["RX_Power_Raw"].split()[0])
            if -27.0 <= rx_power <= -8.0:
                self.results["OpticalPowerStatus"] = "Good"
            else:
                self.results["OpticalPowerStatus"] = "Out of Range"
                
        except Exception as e:
            print(f"Error getting optical power status: {str(e)}")
            self.results["OpticalPowerStatus"] = "Error"

    def get_wifi_status(self):
        try:
            self.driver.get("http://192.168.100.1/html/ssmp/wlan/wlanbasic.asp")
            
            # 2.4GHz status
            self.results["WifiStatus_2"] = self.safe_get_text("//input[@id='wlan24G']/following-sibling::span")
            self.results["SignalStrength2"] = self.safe_get_strength("2.4G")
            
            # 5GHz status
            self.results["WifiStatus_5"] = self.safe_get_text("//input[@id='wlan5G']/following-sibling::span")
            self.results["SignalStrength5"] = self.safe_get_strength("5G")
            
        except Exception as e:
            print(f"Error getting WiFi status: {str(e)}")

    def get_system_status(self):
        try:
            self.driver.get("http://192.168.100.1/html/ssmp/deviceinfo/deviceinfo.asp")
            
            # Extract system information
            self.results["CPU_Use"] = self.safe_get_text("//div[contains(text(),'CPU Usage')]/following-sibling::div")
            self.results["Memory_use"] = self.safe_get_text("//div[contains(text(),'Memory Usage')]/following-sibling::div")
            
        except Exception as e:
            print(f"Error getting system status: {str(e)}")

    def safe_get_text(self, xpath, default=""):
        try:
            return self.driver.find_element(By.XPATH, xpath).text.strip()
        except:
            return default

    def safe_get_strength(self, band):
        try:
            # This is a placeholder - adjust the selector based on actual page structure
            strength_element = self.driver.find_element(By.XPATH, f"//div[contains(text(),'Signal Strength ({band})')]/following-sibling::div")
            return strength_element.text.strip()
        except:
            return "N/A"

    def factory_reset(self):
        try:
            self.driver.get("http://192.168.100.1/html/ssmp/accoutcfg/ontmngt.asp")
            
            # Click restore defaults button
            reset_button = WebDriverWait(self.driver, 10).until(
                EC.element_to_be_clickable((By.XPATH, "//input[@value='Restore Defaults']"))
            )
            reset_button.click()
            
            # Handle alert if present
            try:
                alert = self.driver.switch_to.alert
                alert.accept()
            except:
                pass
                
            print("Factory reset initiated. Waiting for device to reboot...")
            time.sleep(120)  # Wait for device to reboot
            
            return True
            
        except Exception as e:
            print(f"Factory reset failed: {str(e)}")
            return False

    def save_results(self):
        try:
            # Check if all statuses are good
            if (self.results["WifiStatus_2"] == "Enabled" and 
                self.results["WifiStatus_5"] == "Enabled" and
                self.results["OpticalPowerStatus"] == "Good" and
                float(self.results["CPU_Use"].strip('%')) < 90 and
                float(self.results["Memory_use"].strip('%')) < 90):
                self.results["Comment"] = "Fine, Reusable"
            else:
                self.results["Comment"] = "Scrap"
            
            # Save to CSV
            df = pd.DataFrame([self.results])
            file_exists = os.path.isfile('ReturnOnuTest1.csv')
            df.to_csv('ReturnOnuTest1.csv', mode='a', header=not file_exists, index=False)
            
            print("Results saved successfully")
            return True
            
        except Exception as e:
            print(f"Error saving results: {str(e)}")
            return False

    def run_test(self):
        try:
            if not self.initialize_driver():
                return False
                
            print("Starting ONT test...")
            
            # Login with credentials
            if not self.login("cgnet", "your_password_here"):
                print("Login failed. Exiting...")
                return False
                
            print("Logged in successfully")
            
            # Get device information
            if not self.get_device_info():
                print("Failed to get device information")
                return False
                
            print("Device information collected")
            
            # Save results
            if not self.save_results():
                print("Failed to save results")
                return False
                
            # Perform factory reset if needed
            if self.results["Comment"] == "Scrap":
                print("Issues detected, performing factory reset...")
                self.factory_reset()
            else:
                print("Device passed all checks")
                
            return True
            
        except Exception as e:
            print(f"An error occurred: {str(e)}")
            return False
            
        finally:
            if self.driver:
                input("Press Enter to close the browser...")
                self.driver.quit()

if __name__ == "__main__":
    tester = ONTTester()
    if tester.run_test():
        print("Test completed successfully")
    else:
        print("Test failed")