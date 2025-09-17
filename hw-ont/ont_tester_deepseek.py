import time
import csv
from datetime import datetime
from selenium import webdriver
from selenium.webdriver.common.by import By
from selenium.webdriver.support.ui import WebDriverWait, Select
from selenium.webdriver.support import expected_conditions as EC
from selenium.webdriver.chrome.options import Options
from selenium.common.exceptions import TimeoutException, NoSuchElementException
import subprocess
import pandas as pd

class ONTAutomation:
    def __init__(self):
        chrome_options = Options()
        # chrome_options.add_argument("--start-maximized")
        chrome_options.add_argument("--disable-notifications")
        chrome_options.add_argument("--disable-popup-blocking")
        
        self.driver = webdriver.Chrome(options=chrome_options)
        self.wait = WebDriverWait(self.driver, 60)
        
        # Variables to store results
        self.current_datetime = datetime.now().strftime("%Y-%m-%d %H:%M:%S")
        self.device_name = ""
        self.sn = ""
        self.software_version = ""
        self.hv = ""
        self.mac_address = ""
        self.rx_power_raw = ""
        self.o_voltage = ""
        self.tx_power_raw = ""
        self.working_temp = ""
        self.optical_power_status = ""
        self.wifi_status_2 = ""
        self.wifi_status_2nego = ""
        self.trimmed_text2 = ""
        self.signal_strength2 = ""
        self.radio_type2 = ""
        self.wifi_status_5 = ""
        self.wifi_status_5nego = ""
        self.trimmed_text5 = ""
        self.signal_strength5 = ""
        self.radio_type5 = ""
        self.physical_inspection = ""
        self.ont_power_on = ""
        self.ont_access_via_lan = ""
        self.cpu_use = ""
        self.memory_use = ""
        self.comment = ""
        self.tested_by = ""
        
    def login(self):
        """Login to the ONT device"""
        self.driver.get("http://192.168.100.1/")
        
        # Wait for page to load and enter credentials
        username_field = self.wait.until(EC.presence_of_element_located((By.NAME, "txt_Username")))
        username_field.clear()
        username_field.send_keys("cgnet")
        
        password_field = self.driver.find_element(By.NAME, "txt_Password")
        password_field.clear()
        password_field.send_keys("Sp33d@123")  # Replace with actual password
        
        login_button = self.driver.find_element(By.NAME, "loginbutton")
        login_button.click()
        
        time.sleep(5)
        
        # Check if login failed and try with telecomadmin credentials
        if "Please try again" in self.driver.page_source:
            username_field = self.driver.find_element(By.ID, "txt_Username")
            username_field.clear()
            username_field.send_keys("telecomadmin")
            
            password_field = self.driver.find_element(By.ID, "txt_Password")
            password_field.clear()
            password_field.send_keys("admintelecom")  # Replace with actual password
            
            login_button = self.driver.find_element(By.ID, "loginbutton")
            login_button.click()
            time.sleep(2)
    
    def wifi_config(self):
        """Configure WiFi settings"""
        # 5G WiFi configuration
        self.driver.get("http://192.168.100.1/html/amp/wlanbasic/WlanBasic.asp?5G")
        
        # Wait for page to load and check for 5GHz wireless text
        self.wait.until(EC.text_to_be_present_in_element((By.TAG_NAME, "body"), "5 GHz wireless"))
        
        # Configure 5G settings
        ssid_field = self.driver.find_element(By.ID, "wlSsid")
        ssid_field.clear()
        ssid_field.send_keys("HW_AAA@5G")
        
        enable_checkbox = self.driver.find_element(By.ID, "wlEnable")
        if not enable_checkbox.is_selected():
            enable_checkbox.click()
            
        hide_checkbox = self.driver.find_element(By.ID, "wlHide")
        if not hide_checkbox.is_selected():
            hide_checkbox.click()
            
        security_dropdown = Select(self.driver.find_element(By.ID, "wlAuthMode"))
        security_dropdown.select_by_visible_text("Open")
        
        apply_button = self.driver.find_element(By.ID, "btnApplySubmit")
        apply_button.click()
        
        time.sleep(2)
        
        # 2.4G WiFi configuration
        self.driver.get("http://192.168.100.1/html/amp/wlanbasic/WlanBasic.asp?2G")
        
        # Wait for page to load and check for 2.4GHz wireless text
        self.wait.until(EC.text_to_be_present_in_element((By.TAG_NAME, "body"), "2.4 GHz wireless"))
        
        # Configure 2.4G settings
        ssid_field = self.driver.find_element(By.ID, "wlSsid")
        ssid_field.clear()
        ssid_field.send_keys("HW_AAA@2G")
        
        security_dropdown = Select(self.driver.find_element(By.ID, "wlAuthMode"))
        security_dropdown.select_by_visible_text("Open")
        
        enable_checkbox = self.driver.find_element(By.ID, "wlEnable")
        if not enable_checkbox.is_selected():
            enable_checkbox.click()
            
        hide_checkbox = self.driver.find_element(By.ID, "wlHide")
        if not hide_checkbox.is_selected():
            hide_checkbox.click()
            
        wmm_checkbox = self.driver.find_element(By.ID, "enableWmm")
        if not wmm_checkbox.is_selected():
            wmm_checkbox.click()
            
        apply_button = self.driver.find_element(By.ID, "btnApplySubmit")
        apply_button.click()
        
        time.sleep(2)
        
        # Call device info function
        self.device_info()
    
    def device_info(self):
        """Get device information"""
        self.driver.get("http://192.168.200.1/html/amp/wificoverinfo/getTopoInfo.asp")
        
        # Get MAC address from page text
        mac_raw = self.driver.find_element(By.TAG_NAME, "body").text
        
        self.driver.get("http://192.168.100.1/html/ssmp/deviceinfo/deviceinfo.asp")
        time.sleep(2)
        
        # Wait for basic information to load
        self.wait.until(EC.text_to_be_present_in_element((By.TAG_NAME, "body"), "Basic Information"))
        
        # Get device info from table
        device_info_table = self.driver.find_element(By.ID, "TabledeviceInfoForm")
        device_info = device_info_table.text
        
        # Parse device information
        lines = device_info.split('\n')
        for line in lines:
            if "Type:" in line:
                self.device_name = line.split("Type:")[1].split("Description:")[0].strip()
            elif "SN:" in line:
                self.sn = line.split("SN:")[1].split("(")[0].strip()
            elif "Version:" in line:
                self.hv = line.split("Version:")[1].split("Software")[0].strip()
            elif "Software Version:" in line:
                self.software_version = line.split("Software Version:")[1].split("Manufacture")[0].strip()
            elif "CPU Usage:" in line:
                self.cpu_use = line.split("CPU Usage:")[1].split("Memory Usage")[0].strip()
            elif "Memory Usage:" in line:
                self.memory_use = line.split("Memory Usage:")[1].split("Custom")[0].strip()
            elif "MAC:" in line:
                self.mac_address = line.split("MAC:")[1].split("Hardware")[0].strip()
        
        # Check if MAC address is available
        self.ont_access_via_lan = "Pass" if self.mac_address else "Fail"
        
        # Get optical information
        self.optical_info()
    
    def optical_info(self):
        """Get optical information"""
        self.driver.get("http://192.168.100.1/html/amp/opticinfo/opticinfo.asp")
        time.sleep(2)
        
        # Wait for optical information to load
        self.wait.until(EC.text_to_be_present_in_element((By.TAG_NAME, "body"), "Optical Information"))
        
        # Get optical info from table
        optical_info_table = self.driver.find_element(By.ID, "optic_status_table")
        optical_info = optical_info_table.text
        
        # Parse optical information
        lines = optical_info.split('\n')
        for line in lines:
            if "Voltage:" in line:
                self.o_voltage = line.split("Voltage:")[1].split("mV")[0].strip()
            elif "Temperature:" in line:
                self.working_temp = line.split("Temperature:")[1].split("℃")[0].strip()
            elif "TX Optical Power:" in line:
                self.tx_power_raw = line.split("TX Optical Power:")[1].split("dBm")[0].strip()
            elif "RX Optical Power:" in line:
                self.rx_power_raw = line.split("RX Optical Power:")[1].split("dBm")[0].strip()
                
                # Check if RX power is within acceptable range
                try:
                    rx_power_value = float(self.rx_power_raw.replace('-', ''))
                    self.optical_power_status = "Pass" if rx_power_value < 23 else "Fail"
                except ValueError:
                    self.optical_power_status = "Fail"
        
        # Call WiFi info function
        self.wifi_info()
    
    def wifi_info(self):
        """Get WiFi information using PowerShell commands"""
        # Disconnect from any WiFi
        subprocess.run(["netsh", "wlan", "disconnect"], shell=True)
        time.sleep(1)
        
        # Connect to 2.4G WiFi
        subprocess.run(["netsh", "wlan", "connect", "HW_AAA@2G"], shell=True)
        time.sleep(4)
        
        # Get WiFi interface properties
        result = subprocess.run(["netsh", "wlan", "show", "interfaces"], 
                              capture_output=True, text=True, shell=True)
        properties_2g = result.stdout
        
        # Check if connected to 2.4G WiFi
        if "HW_AAA@2G" in properties_2g:
            self.wifi_status_2 = "Pass"
            
            # Extract signal strength
            for line in properties_2g.split('\n'):
                if "Signal" in line and ":" in line:
                    self.signal_strength2 = line.split(":")[1].strip()
                elif "Radio type" in line and ":" in line:
                    self.radio_type2 = line.split(":")[1].strip()
            
            # Get link speed
            result = subprocess.run([
                "powershell", 
                "(netsh wlan show interfaces) -Match '^\\s+Receive rate \\(Mbps\\)' -Replace '^\\s+Receive rate \\(Mbps\\)\\s+:\\s+',''"
            ], capture_output=True, text=True, shell=True)
            self.trimmed_text2 = result.stdout.strip()
            
            # Check if link speed is acceptable
            try:
                link_speed = float(self.trimmed_text2)
                self.wifi_status_2nego = "Pass" if link_speed >= 70 else "Fail"
            except ValueError:
                self.wifi_status_2nego = "Fail"
        else:
            self.wifi_status_2 = "Fail"
            self.wifi_status_2nego = "Fail"
        
        # Disconnect from WiFi
        subprocess.run(["netsh", "wlan", "disconnect"], shell=True)
        
        # Connect to 5G WiFi
        subprocess.run(["netsh", "wlan", "connect", "HW_AAA@5G"], shell=True)
        time.sleep(4)
        
        # Get WiFi interface properties
        result = subprocess.run(["netsh", "wlan", "show", "interfaces"], 
                              capture_output=True, text=True, shell=True)
        properties_5g = result.stdout
        
        # Check if connected to 5G WiFi
        if "HW_AAA@5G" in properties_5g:
            self.wifi_status_5 = "Pass"
            
            # Extract signal strength
            for line in properties_5g.split('\n'):
                if "Signal" in line and ":" in line:
                    self.signal_strength5 = line.split(":")[1].strip()
                elif "Radio type" in line and ":" in line:
                    self.radio_type5 = line.split(":")[1].strip()
            
            # Get link speed
            result = subprocess.run([
                "powershell", 
                "(netsh wlan show interfaces) -Match '^\\s+Receive rate \\(Mbps\\)' -Replace '^\\s+Receive rate \\(Mbps\\)\\s+:\\s+',''"
            ], capture_output=True, text=True, shell=True)
            self.trimmed_text5 = result.stdout.strip()
            
            # Check if link speed is acceptable
            try:
                link_speed = float(self.trimmed_text5)
                self.wifi_status_5nego = "Pass" if link_speed >= 600 else "Fail"
            except ValueError:
                self.wifi_status_5nego = "Fail"
        else:
            self.wifi_status_5 = "Fail"
            self.wifi_status_5nego = "Fail"
        
        # Disconnect from WiFi
        subprocess.run(["netsh", "wlan", "disconnect"], shell=True)
        
        # Determine final result
        self.final_results()
    
    def final_results(self):
        """Determine final results and save to CSV"""
        # Check if all tests passed
        if (self.wifi_status_2 == "Pass" and 
            self.wifi_status_5 == "Pass" and 
            self.wifi_status_2nego == "Pass" and 
            self.wifi_status_5nego == "Pass" and 
            self.optical_power_status == "Pass" and 
            self.ont_access_via_lan == "Pass"):
            self.comment = "Fine, Reusable"
        else:
            self.comment = "Scrap"
        
        # Save results to CSV
        self.save_to_csv()
    
    def save_to_csv(self):
        """Save results to CSV file"""
        data = {
            'Date and time': [self.current_datetime],
            'DeviceName': [self.device_name],
            'SN': [self.sn],
            'SoftwareVersion': [self.software_version],
            'HV': [self.hv],
            'MacAddress': [self.mac_address],
            'RX_Power_Raw': [self.rx_power_raw],
            'O_Voltage': [self.o_voltage],
            'TX_Power_Raw': [self.tx_power_raw],
            'Working_Temp': [self.working_temp],
            'OpticalPowerStatus': [self.optical_power_status],
            'WifiStatus_2': [self.wifi_status_2],
            'WifiStatus_2Nego': [self.wifi_status_2nego],
            'TrimmedText2': [self.trimmed_text2],
            'SignalStrength2': [self.signal_strength2],
            'RadioType2': [self.radio_type2],
            'WifiStatus_5': [self.wifi_status_5],
            'WifiStatus_5Nego': [self.wifi_status_5nego],
            'TrimmedText5': [self.trimmed_text5],
            'SignalStrength5': [self.signal_strength5],
            'RadioType5': [self.radio_type5],
            'Physical_inspection': [self.physical_inspection],
            'OntPowerOn': [self.ont_power_on],
            'OntAccessViaLan': [self.ont_access_via_lan],
            'CPU_Use': [self.cpu_use],
            'Memory_use': [self.memory_use],
            'Comment': [self.comment],
            'TestedBy': [self.tested_by]
        }
        
        df = pd.DataFrame(data)
        
        # Append to CSV file
        try:
            existing_df = pd.read_csv("C:\\Users\\dipuk\\OneDrive\\Desktop\\ReturnOnuTest1.csv")
            final_df = pd.concat([existing_df, df], ignore_index=True)
            final_df.to_csv("C:\\Users\\dipuk\\OneDrive\\Desktop\\ReturnOnuTest1.csv", index=False)
        except FileNotFoundError:
            df.to_csv("C:\\Users\\dipuk\\OneDrive\\Desktop\\ReturnOnuTest1.csv", index=False)
    
    def factory_reset(self):
        """Perform factory reset"""
        self.driver.get("http://192.168.100.1/html/ssmp/accoutcfg/ontmngt.asp")
        
        # Click restore defaults button
        restore_button = self.driver.find_element(By.ID, "btnRestoreDftCfg")
        restore_button.click()
        
        # Handle confirmation dialog
        try:
            alert = self.driver.switch_to.alert
            alert.accept()
        except:
            pass
    
    def close_browser(self):
        """Close the browser"""
        self.driver.quit()
    
    def quick_test(self):
        """Open the page and immediately close the browser"""
        try:
            self.driver.get("http://192.168.100.1/")
            time.sleep(2)  # Wait a moment to ensure page loads
            print("Page loaded successfully, closing browser...")
        except Exception as e:
            print(f"An error occurred: {str(e)}")
        finally:
            self.driver.quit()
            
    def run_test(self):
        """Run the complete test"""
        try:
            self.login()
            self.wifi_config()
            self.factory_reset()
            self.close_browser()
                
            # Display results (simplified version)
            print(f"The ONT is {self.comment}")
            print(f"S/N: {self.sn}")
            print(f"Mac: {self.mac_address}")
            print(f"Optical: {self.optical_power_status}")
            print(f"Wifi2.4G: {self.trimmed_text2}")
            print(f"2.4G strength: {self.signal_strength2}")
            print(f"Wifi5G: {self.trimmed_text5}")
            print(f"5G strength: {self.signal_strength5}")
                
        except Exception as e:
            print(f"An error occurred: {str(e)}")
            self.close_browser()

# Run the test
if __name__ == "__main__":
    ont_test = ONTAutomation()
    # Use quick_test() to just open and close, or run_test() for full test
    # ont_test.quick_test()  # This will just open the page and close the browser
    ont_test.login()
    ont_test.wifi_config()
    