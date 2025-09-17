import pyautogui
import subprocess
import time

# Step 1: Open Notepad
subprocess.Popen(['notepad.exe'])
time.sleep(2)  # Wait for Notepad to open

# Step 3: New Tab in Notepad
pyautogui.hotkey('ctrl', 'T')
time.sleep(1)

# Step 2: Type some text
pyautogui.write("Hello from Python automation!", interval=0.1)

# Step 3: Save the file using Ctrl+S
pyautogui.hotkey('ctrl', 's')
time.sleep(1)

# Step 4: Type the filename and press Enter
pyautogui.write("automated_note.txt")
pyautogui.press('enter')
time.sleep(1)

# Step 5: Close Notepad
pyautogui.hotkey('alt', 'F4')

print("Notepad closed successfully.")

# Step 6: Open Chrome and search 192.168.1.254
subprocess.Popen([r'C:\Program Files\Google\Chrome\Application\chrome.exe', '--new-window', 'https://192.168.1.254'])
time.sleep(2)  # Wait for Chrome to open

# Step 7: Input the login credentials
pyautogui.write("AdminGPON", interval=0.1)
pyautogui.press('tab')
pyautogui.write("ALC#FGU", interval=0.1)
pyautogui.press('enter')
