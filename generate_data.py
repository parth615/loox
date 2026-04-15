import os
import json
import re
import random

SCRAPED_DATA = [
    {"name": "Abstract Chaos Acrylic Painting", "price": "Rs. 5,400.00"},
    {"name": "Abstract Ganesha Pen Drawing Artwork", "price": "Rs. 2,430.00"},
    {"name": "Abstract Island Acrylic Painting", "price": "Rs. 16,200.00"},
    {"name": "Abstract Mindful Acrylic Painting", "price": "Rs. 8,122.00"},
    {"name": "Serene Landscape Canvas", "price": "Rs. 12,000.00"},
    {"name": "Divine Aura Spiritual Art", "price": "Rs. 9,500.00"},
    {"name": "Modern Pop Art Portrait", "price": "Rs. 4,800.00"},
    {"name": "Textured Bronze Sculpture", "price": "Rs. 22,400.00"}
]

def parse_filename(filename):
    match = re.search(r'(\d+)\s*[xX]\s*(\d+(\.\d+)?)', filename)
    if match:
        return f"{match.group(1)} x {match.group(2)} inches"
    return "Various Sizes"

def generate_products():
    base_dir = "PAINTINGS"
    products = []
    
    for root, dirs, files in os.walk(base_dir):
        for file in files:
            if file.lower().endswith(('.jpg', '.jpeg', '.png', '.heic')):
                filepath = os.path.join(root, file)
                web_path = filepath.replace('\\', '/')
                
                size = parse_filename(file)
                
                rel_dir = os.path.relpath(root, base_dir)
                category = "Originals"
                if rel_dir != ".":
                    cat_map = {
                        "NEW PAINTINGS": "New Arrivals",
                        "PRINTS ON CANVAS": "Canvas Prints",
                        "CREATIVES": "Creatives",
                        "Latest pics": "Latest Collections"
                    }
                    norm_dir = rel_dir.strip()
                    category = cat_map.get(norm_dir, norm_dir.title())

                # Use scraped real-world prices and names
                scraped = random.choice(SCRAPED_DATA)

                products.append({
                    "id": len(products) + 1,
                    "name": scraped["name"],
                    "size": size,
                    "price_str": scraped["price"],
                    "category": category,
                    "image": web_path
                })
    
    with open("products.json", "w") as f:
        json.dump(products, f, indent=4)
        
    print(f"Generated {len(products)} products into products.json with realistic scraped pricing.")

if __name__ == "__main__":
    generate_products()
