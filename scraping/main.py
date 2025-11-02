from selenium import webdriver
from selenium.webdriver.common.by import By
from selenium.webdriver.support.ui import WebDriverWait
from selenium.webdriver.support import expected_conditions as EC
import time

# Initialize Chrome webdriver
driver = webdriver.Chrome()
url = 'https://www.ratopati.com/'

try:
    # Navigate to the URL
    driver.get(url)
    
    # Wait for news articles to load
    wait = WebDriverWait(driver, 10)
    
    # Find all article elements
    articles = wait.until(EC.presence_of_all_elements_located((By.CSS_SELECTOR, 'h2.heading.text--black')))
    
    # Extract data from each article
    for article in articles[:10]:  # Get first 10 latest articles
        try:
            # Find title and content
            title_elem = article.find_element(By.Class_, 'heading text--black')
            title = title_elem.text
            
            # Get article link
            link_elem = title_elem.find_element(By.TAG_NAME, 'a')
            link = link_elem.get_attribute('href')
            
            # Navigate to article page to get content
            driver.execute_script("window.open('');")
            driver.switch_to.window(driver.window_handles[1])
            driver.get(link)
            
            # Wait for and get article content
            content_elem = wait.until(EC.presence_of_element_located((By.CSS_SELECTOR, '.news-content')))
            content = content_elem.text
            
            print(f'Title: {title}')
            print(f'Link: {link}')
            print(f'Content: {content[:200]}...\n')  # Print first 200 chars
            print('---')
            
            # Close article tab and switch back
            driver.close()
            driver.switch_to.window(driver.window_handles[0])
            
        except Exception as e:
            print(f'Error extracting article data: {e}')
            continue

finally:
    # Close the browser
    driver.quit()
