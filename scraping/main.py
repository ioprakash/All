
#step0: import the required libraries
import requests

url = 'https://www.onlinekhabar.com/'

# step1: get the html

r=requests.get(url)
htmlContent = r.content

print(htmlContent)

# step2: parse the html
# soup = BeautifulSoup(htmlContent, 'html.parser')
# print(soup.prettify)



