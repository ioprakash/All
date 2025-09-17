from bs4 import BeautifulSoup

var1 = 56
var2 = 78
var3 = 90
var4 = int(input("Enter a number: "))
if var1 > var4:
    print("var1 is greater")    
else:
    print(" is greater")

    html = "<html><body><h1>Hello, World!</h1></body></html>"
    soup = BeautifulSoup(html, 'html.parser')

    # Find all the h1 tags in the HTML
    h1_tags = soup.find_all('h1')

    # Print the text content of each h1 tag
    for tag in h1_tags:
        print(tag.text)