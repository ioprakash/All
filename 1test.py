# Function to extract the last name from a full name string
def extract_last_name(full_name):
    # Split the full name by spaces
    name_parts = full_name.split()
    # Get the last part of the split name
    last_name = name_parts[-1]
    return last_name

# Example cases
name1 = "ram kumar thatiwada sharma"
name2 = "shayam bista nannu yadav"

# Extract last names
last_name1 = extract_last_name(name1)
last_name2 = extract_last_name(name2)

print(f"{last_name1}")