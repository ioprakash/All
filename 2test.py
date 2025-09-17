def extract_district(sentence):
    # Split the sentence into components
    components = sentence.split(", ")
    
    # Extract the district component
    district = components[2]
    
    return district

# Example usage
example_text1 = "Mustang Chowk - Pokhara Lekhanath Metropolitan, Kaski, Gandaki, Western, Nepal"
example_text2 = "Rajbanshi chok, Biratnagar - Biratnagar Submetropolitan, Morang, Koshi, Eastern, Nepal"

district1 = extract_district(example_text1)
district2 = extract_district(example_text2)

print(f"Extracted district from first text: {district1}")
print(f"Extracted district from second text: {district2}")
