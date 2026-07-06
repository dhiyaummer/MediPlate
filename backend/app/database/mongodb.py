import motor.motor_asyncio
from datetime import datetime
from bson import ObjectId
from app.config import get_settings

settings = get_settings()

client: motor.motor_asyncio.AsyncIOMotorClient | None = None
db: motor.motor_asyncio.AsyncIOMotorDatabase | None = None


async def seed_database(database: motor.motor_asyncio.AsyncIOMotorDatabase) -> None:
    """Seed the database with default foods and restaurants if they are empty."""
    food_count = await database["foods"].count_documents({})
    if food_count == 0:
        print("[SEED] Seeding foods catalogue...")
        foods_to_seed = [
            # Diabetes risky
            {"name": "Cake", "category": "Dessert", "calories_per_100g": 371.0, "protein_g": 5.3, "carbs_g": 53.0, "fat_g": 15.0, "fiber_g": 1.6, "sugar_g": 40.0, "sodium_mg": 315.0, "is_allergen_free": False, "allergens": ["gluten", "dairy"], "price": 250.0},
            {"name": "Ice Cream", "category": "Dessert", "calories_per_100g": 207.0, "protein_g": 3.5, "carbs_g": 24.0, "fat_g": 11.0, "fiber_g": 0.7, "sugar_g": 21.0, "sodium_mg": 80.0, "is_allergen_free": False, "allergens": ["dairy"], "price": 180.0},
            {"name": "Soda", "category": "Beverage", "calories_per_100g": 41.0, "protein_g": 0.0, "carbs_g": 10.0, "fat_g": 0.0, "fiber_g": 0.0, "sugar_g": 10.0, "sodium_mg": 4.0, "is_allergen_free": True, "allergens": [], "price": 60.0},
            {"name": "White Rice", "category": "Grain", "calories_per_100g": 130.0, "protein_g": 2.7, "carbs_g": 28.0, "fat_g": 0.3, "fiber_g": 0.4, "sugar_g": 0.1, "sodium_mg": 1.0, "is_allergen_free": True, "allergens": [], "price": 80.0},
            {"name": "Sugary Drinks", "category": "Beverage", "calories_per_100g": 45.0, "protein_g": 0.0, "carbs_g": 11.0, "fat_g": 0.0, "fiber_g": 0.0, "sugar_g": 11.0, "sodium_mg": 5.0, "is_allergen_free": True, "allergens": [], "price": 70.0},
            
            # Hypertension risky
            {"name": "Fries", "category": "Sides", "calories_per_100g": 312.0, "protein_g": 3.4, "carbs_g": 41.0, "fat_g": 15.0, "fiber_g": 3.8, "sugar_g": 0.3, "sodium_mg": 480.0, "is_allergen_free": True, "allergens": [], "price": 120.0},
            {"name": "Pizza", "category": "Main", "calories_per_100g": 266.0, "protein_g": 11.0, "carbs_g": 33.0, "fat_g": 10.0, "fiber_g": 2.3, "sugar_g": 3.6, "sodium_mg": 600.0, "is_allergen_free": False, "allergens": ["gluten", "dairy"], "price": 350.0},
            {"name": "Pickles", "category": "Condiment", "calories_per_100g": 11.0, "protein_g": 0.3, "carbs_g": 2.3, "fat_g": 0.2, "fiber_g": 1.2, "sugar_g": 1.1, "sodium_mg": 800.0, "is_allergen_free": True, "allergens": [], "price": 50.0},
            {"name": "Chips", "category": "Snack", "calories_per_100g": 536.0, "protein_g": 7.0, "carbs_g": 53.0, "fat_g": 35.0, "fiber_g": 3.0, "sugar_g": 0.5, "sodium_mg": 520.0, "is_allergen_free": True, "allergens": [], "price": 90.0},
            {"name": "Instant Noodles", "category": "Main", "calories_per_100g": 450.0, "protein_g": 9.0, "carbs_g": 65.0, "fat_g": 17.0, "fiber_g": 2.5, "sugar_g": 1.5, "sodium_mg": 950.0, "is_allergen_free": False, "allergens": ["gluten"], "price": 100.0},
            {"name": "Salt", "category": "Condiment", "calories_per_100g": 0.0, "protein_g": 0.0, "carbs_g": 0.0, "fat_g": 0.0, "fiber_g": 0.0, "sugar_g": 0.0, "sodium_mg": 38758.0, "is_allergen_free": True, "allergens": [], "price": 20.0},

            # High Cholesterol risky
            {"name": "Burgers", "category": "Main", "calories_per_100g": 295.0, "protein_g": 17.0, "carbs_g": 24.0, "fat_g": 25.0, "fiber_g": 1.5, "sugar_g": 4.0, "sodium_mg": 450.0, "is_allergen_free": False, "allergens": ["gluten", "dairy"], "price": 280.0},
            {"name": "Fried Chicken", "category": "Main", "calories_per_100g": 246.0, "protein_g": 19.0, "carbs_g": 8.0, "fat_g": 20.0, "fiber_g": 0.0, "sugar_g": 0.0, "sodium_mg": 350.0, "is_allergen_free": False, "allergens": ["gluten"], "price": 220.0},
            {"name": "Butter Chicken", "category": "Main", "calories_per_100g": 230.0, "protein_g": 16.0, "carbs_g": 8.0, "fat_g": 22.0, "fiber_g": 0.5, "sugar_g": 3.0, "sodium_mg": 400.0, "is_allergen_free": False, "allergens": ["dairy"], "price": 300.0},
            {"name": "Bacon", "category": "Meat", "calories_per_100g": 541.0, "protein_g": 37.0, "carbs_g": 1.4, "fat_g": 35.0, "fiber_g": 0.0, "sugar_g": 0.0, "sodium_mg": 1700.0, "is_allergen_free": True, "allergens": [], "price": 260.0},
            {"name": "Cream Pasta", "category": "Main", "calories_per_100g": 350.0, "protein_g": 12.0, "carbs_g": 40.0, "fat_g": 18.0, "fiber_g": 2.0, "sugar_g": 2.0, "sodium_mg": 450.0, "is_allergen_free": False, "allergens": ["gluten", "dairy"], "price": 240.0},

            # Anemia recommended
            {"name": "Spinach", "category": "Vegetable", "calories_per_100g": 23.0, "protein_g": 2.9, "carbs_g": 3.6, "fat_g": 0.4, "fiber_g": 2.2, "sugar_g": 0.4, "sodium_mg": 79.0, "is_allergen_free": True, "allergens": [], "price": 90.0},
            {"name": "Lentils", "category": "Protein", "calories_per_100g": 116.0, "protein_g": 9.0, "carbs_g": 20.0, "fat_g": 0.4, "fiber_g": 7.9, "sugar_g": 1.8, "sodium_mg": 2.0, "is_allergen_free": True, "allergens": [], "price": 110.0},
            {"name": "Beans", "category": "Protein", "calories_per_100g": 127.0, "protein_g": 8.7, "carbs_g": 22.8, "fat_g": 0.5, "fiber_g": 6.4, "sugar_g": 0.3, "sodium_mg": 2.0, "is_allergen_free": True, "allergens": [], "price": 95.0},
            {"name": "Tofu", "category": "Protein", "calories_per_100g": 76.0, "protein_g": 8.0, "carbs_g": 1.9, "fat_g": 4.8, "fiber_g": 0.3, "sugar_g": 0.7, "sodium_mg": 7.0, "is_allergen_free": True, "allergens": ["soy"], "price": 130.0},

            # Healthy options / alternatives
            {"name": "Grilled Chicken Salad", "category": "Salad", "calories_per_100g": 120.0, "protein_g": 15.0, "carbs_g": 5.0, "fat_g": 4.0, "fiber_g": 2.0, "sugar_g": 1.5, "sodium_mg": 100.0, "is_allergen_free": True, "allergens": [], "price": 200.0},
            {"name": "Vegetable Soup", "category": "Soup", "calories_per_100g": 45.0, "protein_g": 2.0, "carbs_g": 10.0, "fat_g": 1.0, "fiber_g": 3.0, "sugar_g": 2.5, "sodium_mg": 120.0, "is_allergen_free": True, "allergens": [], "price": 140.0},
            {"name": "Salmon", "category": "Protein", "calories_per_100g": 208.0, "protein_g": 20.0, "carbs_g": 0.0, "fat_g": 13.0, "fiber_g": 0.0, "sugar_g": 0.0, "sodium_mg": 50.0, "is_allergen_free": True, "allergens": ["fish"], "price": 320.0},
            {"name": "Oats", "category": "Grain", "calories_per_100g": 389.0, "protein_g": 13.15, "carbs_g": 67.7, "fat_g": 6.9, "fiber_g": 10.1, "sugar_g": 1.0, "sodium_mg": 2.0, "is_allergen_free": True, "allergens": [], "price": 150.0},
            {"name": "Quinoa", "category": "Grain", "calories_per_100g": 120.0, "protein_g": 4.4, "carbs_g": 21.3, "fat_g": 1.9, "fiber_g": 2.8, "sugar_g": 0.9, "sodium_mg": 7.0, "is_allergen_free": True, "allergens": [], "price": 170.0},
            {"name": "Avocado", "category": "Fruit", "calories_per_100g": 160.0, "protein_g": 2.0, "carbs_g": 8.5, "fat_g": 14.7, "fiber_g": 6.7, "sugar_g": 0.7, "sodium_mg": 7.0, "is_allergen_free": True, "allergens": [], "price": 160.0},
            {"name": "Walnuts", "category": "Snack", "calories_per_100g": 654.0, "protein_g": 15.2, "carbs_g": 13.7, "fat_g": 65.2, "fiber_g": 6.7, "sugar_g": 2.6, "sodium_mg": 2.0, "is_allergen_free": False, "allergens": ["nuts"], "price": 280.0},
            
            # Additional foods for meal plan
            {"name": "Eggs", "category": "Protein", "calories_per_100g": 155.0, "protein_g": 13.0, "carbs_g": 1.1, "fat_g": 11.0, "fiber_g": 0.0, "sugar_g": 1.1, "sodium_mg": 126.0, "is_allergen_free": False, "allergens": ["egg"], "price": 100.0},
            {"name": "Greek Yogurt", "category": "Dairy", "calories_per_100g": 59.0, "protein_g": 10.0, "carbs_g": 3.6, "fat_g": 0.4, "fiber_g": 0.0, "sugar_g": 3.6, "sodium_mg": 36.0, "is_allergen_free": False, "allergens": ["dairy"], "price": 120.0},
            {"name": "Chia Seeds", "category": "Snack", "calories_per_100g": 486.0, "protein_g": 16.5, "carbs_g": 42.1, "fat_g": 30.7, "fiber_g": 34.4, "sugar_g": 0.0, "sodium_mg": 16.0, "is_allergen_free": False, "allergens": ["seed"], "price": 200.0},
            {"name": "Banana", "category": "Fruit", "calories_per_100g": 89.0, "protein_g": 1.1, "carbs_g": 22.8, "fat_g": 0.3, "fiber_g": 2.6, "sugar_g": 12.2, "sodium_mg": 1.0, "is_allergen_free": True, "allergens": [], "price": 60.0},
            {"name": "Brown Rice", "category": "Grain", "calories_per_100g": 111.0, "protein_g": 2.6, "carbs_g": 23.0, "fat_g": 0.9, "fiber_g": 1.8, "sugar_g": 0.9, "sodium_mg": 5.0, "is_allergen_free": True, "allergens": [], "price": 90.0},
            {"name": "Carrots", "category": "Vegetable", "calories_per_100g": 41.0, "protein_g": 0.9, "carbs_g": 9.6, "fat_g": 0.2, "fiber_g": 2.8, "sugar_g": 4.7, "sodium_mg": 69.0, "is_allergen_free": True, "allergens": [], "price": 50.0},
            {"name": "Hummus", "category": "Snack", "calories_per_100g": 166.0, "protein_g": 8.0, "carbs_g": 14.0, "fat_g": 9.0, "fiber_g": 6.0, "sugar_g": 0.6, "sodium_mg": 200.0, "is_allergen_free": False, "allergens": ["sesame"], "price": 110.0},
            {"name": "Apple", "category": "Fruit", "calories_per_100g": 52.0, "protein_g": 0.3, "carbs_g": 13.8, "fat_g": 0.2, "fiber_g": 2.4, "sugar_g": 10.4, "sodium_mg": 1.0, "is_allergen_free": True, "allergens": [], "price": 80.0},
            {"name": "Berries", "category": "Fruit", "calories_per_100g": 57.0, "protein_g": 0.7, "carbs_g": 12.0, "fat_g": 0.3, "fiber_g": 2.4, "sugar_g": 4.9, "sodium_mg": 1.0, "is_allergen_free": True, "allergens": [], "price": 150.0},
            {"name": "Paneer", "category": "Dairy", "calories_per_100g": 265.0, "protein_g": 18.0, "carbs_g": 3.0, "fat_g": 20.0, "fiber_g": 0.0, "sugar_g": 2.7, "sodium_mg": 30.0, "is_allergen_free": False, "allergens": ["dairy"], "price": 180.0},
            {"name": "Green Tea", "category": "Beverage", "calories_per_100g": 1.0, "protein_g": 0.3, "carbs_g": 0.3, "fat_g": 0.0, "fiber_g": 0.0, "sugar_g": 0.0, "sodium_mg": 1.0, "is_allergen_free": True, "allergens": [], "price": 40.0},
        ]
        result = await database["foods"].insert_many(foods_to_seed)
        print(f"[SEED] Seeded {len(result.inserted_ids)} foods.")

        # Create a text index on foods for name and category search
        await database["foods"].create_index([("name", "text"), ("category", "text")])

    restaurant_count = await database["restaurants"].count_documents({})
    if restaurant_count == 0:
        print("[SEED] Seeding default restaurant...")
        # Get all foods to create menu items
        cursor = database["foods"].find({})
        seeded_foods = await cursor.to_list(length=100)
        
        menu_items = [
            {
                "food_id": f["_id"],
                "name": f["name"],
                "price": f.get("price", 150.0),
                "category": f["category"]
            }
            for f in seeded_foods
        ]

        restaurant = {
            "name": "NutriBite Wellness Kitchen",
            "description": "Premium health-focused kitchen serving clinic-backed menu items customized for your body's needs.",
            "cuisine_type": "Healthy / Salads",
            "address": "123 Wellness Highway, Indiranagar",
            "city": "Bangalore",
            "rating": 4.8,
            "is_healthy_certified": True,
            "menu_items": menu_items,
            "contact_phone": "+91 99999 88888",
            "image_url": "https://images.unsplash.com/photo-1498837167922-ddd27525d352",
            "created_at": datetime.utcnow()
        }
        await database["restaurants"].insert_one(restaurant)
        print("[SEED] Seeded default wellness restaurant successfully.")


async def connect_to_mongo() -> None:
    """Open the MongoDB Atlas connection pool on startup."""
    global client, db
    client = motor.motor_asyncio.AsyncIOMotorClient(
        settings.MONGODB_URI,
        serverSelectionTimeoutMS=5000,
    )
    db = client[settings.DATABASE_NAME]
    # Verify the connection is alive
    await client.admin.command("ping")
    print(f"[OK] Connected to MongoDB Atlas - database: '{settings.DATABASE_NAME}'")
    
    # Run seed database
    await seed_database(db)


async def close_mongo_connection() -> None:
    """Close the MongoDB connection pool on shutdown."""
    global client
    if client:
        client.close()
        print("[CLOSED] MongoDB connection closed.")


def get_database() -> motor.motor_asyncio.AsyncIOMotorDatabase:
    """Return the shared database instance (used in dependency injection)."""
    if db is None:
        raise RuntimeError("Database connection has not been initialised yet.")
    return db

