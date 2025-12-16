
USE RestaurantMngtDB


-- USERS TABLE
CREATE TABLE Users (
    user_id INT IDENTITY(1,1) PRIMARY KEY,
    first_name NVARCHAR(50) NOT NULL,
    last_name NVARCHAR(50) NOT NULL,
    email NVARCHAR(100) NOT NULL,
    phone_number NVARCHAR(15) NOT NULL,
    password NVARCHAR(255) NOT NULL,
    user_type NVARCHAR(20) NOT NULL 
    CHECK (user_type IN ('admin', 'user')) 
    DEFAULT 'user',
    created_at DATETIME2 NOT NULL DEFAULT GETDATE(),
    updated_at DATETIME2 NOT NULL DEFAULT GETDATE()
);

-- RESTAURANTS TABLE
CREATE TABLE Restaurants (
    restaurant_id INT IDENTITY(1,1) PRIMARY KEY,
    name NVARCHAR(100) NOT NULL,
    description NVARCHAR(500) NOT NULL,
    address NVARCHAR(200) NOT NULL,
    city NVARCHAR(50) NOT NULL,
    phone_number NVARCHAR(15) NOT NULL,
    email NVARCHAR(100) NOT NULL,
    opening_time TIME NOT NULL,
    closing_time TIME NOT NULL,
    cuisine_type NVARCHAR(50) NOT NULL,
    is_active BIT NOT NULL DEFAULT 1,
    created_at DATETIME2 NOT NULL DEFAULT GETDATE()
);

-- CATEGORIES TABLE
CREATE TABLE Categories (
    category_id INT IDENTITY(1,1) PRIMARY KEY,
    restaurant_id INT NOT NULL,
    name NVARCHAR(50) NOT NULL,
    description NVARCHAR(255) NOT NULL,
    is_active BIT NOT NULL DEFAULT 1,
    created_at DATETIME2 NOT NULL DEFAULT GETDATE(),
    FOREIGN KEY (restaurant_id) REFERENCES Restaurants(restaurant_id)
);

-- MENU ITEMS TABLE
CREATE TABLE MenuItems (
    menu_item_id INT IDENTITY(1,1) PRIMARY KEY,
    restaurant_id INT NOT NULL,
    category_id INT NOT NULL,
    name NVARCHAR(100) NOT NULL,
    description NVARCHAR(500) NOT NULL,
    price DECIMAL(10,2) NOT NULL,
    is_available BIT NOT NULL DEFAULT 1,
    created_at DATETIME2 NOT NULL DEFAULT GETDATE(),
    FOREIGN KEY (restaurant_id) REFERENCES Restaurants(restaurant_id),
    FOREIGN KEY (category_id) REFERENCES Categories(category_id)
);

-- ORDERS TABLE
CREATE TABLE Orders (
    order_id INT IDENTITY(1,1) PRIMARY KEY,
    restaurant_id INT NOT NULL,
    customer_id INT NOT NULL,
    order_type NVARCHAR(20) NOT NULL,
    status NVARCHAR(20) NOT NULL 
       CHECK (status IN ('pending', 'confirmed', 'fulfilled')) 
       DEFAULT 'pending',
    total_amount DECIMAL(10,2) NOT NULL,
    created_at DATETIME2 NOT NULL DEFAULT GETDATE(),
    FOREIGN KEY (restaurant_id) REFERENCES Restaurants(restaurant_id),
    FOREIGN KEY (customer_id) REFERENCES Users(user_id)
);

-- ORDER ITEMS TABLE
CREATE TABLE OrderItems (
    order_item_id INT IDENTITY(1,1) PRIMARY KEY,
    order_id INT NOT NULL,
    menu_item_id INT NOT NULL,
    quantity INT NOT NULL,
    unit_price DECIMAL(10,2) NOT NULL,
    total_price DECIMAL(10,2) NOT NULL,
    created_at DATETIME2 NOT NULL DEFAULT GETDATE(),
    FOREIGN KEY (order_id) REFERENCES Orders(order_id),
    FOREIGN KEY (menu_item_id) REFERENCES MenuItems(menu_item_id)
);

-- Insert sample data into Users table (Kenyan names and numbers)
INSERT INTO Users (first_name, last_name, email, phone_number, password, user_type) VALUES
('John', 'Kamau', 'john.kamau@gmail.com', '+254712345678', 'hashed_password_1', 'user'),
('Mary', 'Wanjiku', 'mary.wanjiku@yahoo.com', '+254723456789', 'hashed_password_2', 'user'),
('James', 'Ochieng', 'james.ochieng@outlook.com', '+254734567890', 'hashed_password_3', 'user'),
('Admin', 'User', 'admin@kenyafood.co.ke', '+254745678901', 'hashed_admin_pass', 'admin'),
('Grace', 'Akinyi', 'grace.akinyi@gmail.com', '+254756789012', 'hashed_password_4', 'user'),
('David', 'Mwangi', 'david.mwangi@yahoo.com', '+254767890123', 'hashed_password_5', 'user');

-- Insert sample data into Restaurants table (5 Nairobi restaurants)
INSERT INTO Restaurants (name, description, address, city, phone_number, email, opening_time, closing_time, cuisine_type) VALUES
('Carnivore Restaurant', 'World famous nyama choma experience', 'Langata Road, Off Langata South Road', 'Nairobi', '+254202266307', 'info@carnivore.co.ke', '12:00', '23:00', 'Kenyan BBQ'),
('Habesha Restaurant', 'Authentic Ethiopian and African cuisine', 'Muindi Mbingu Street', 'Nairobi', '+254722123456', 'habesha.restaurant@gmail.com', '10:00', '22:00', 'Ethiopian'),
('Mama Oliech Restaurant', 'Famous for fried fish and traditional dishes', 'Homa Bay Road, Komarock', 'Nairobi', '+254733234567', 'mamaoliech@gmail.com', '08:00', '20:00', 'Luo Traditional'),
('Talisman Restaurant', 'Upscale dining with continental and Kenyan dishes', 'Ngong Road, Karen', 'Nairobi', '+254204003100', 'info@thetalisman.co.ke', '11:00', '23:00', 'Continental'),
('Java House', 'Coffee, burgers, and casual dining', 'Multiple Locations', 'Nairobi', '+254204444555', 'info@javahouse.co.ke', '06:00', '23:00', 'Casual Dining');

-- Insert sample data into Categories table (4 categories per restaurant)
INSERT INTO Categories (restaurant_id, name, description) VALUES
-- Carnivore Restaurant Categories (restaurant_id = 1)
(1, 'Nyama Choma', 'Traditional Kenyan roasted meats'),
(1, 'Grilled Specialties', 'Various grilled meat options'),
(1, 'Traditional Sides', 'Authentic Kenyan side dishes'),
(1, 'Beverages', 'Local and international drinks'),

-- Habesha Restaurant Categories (restaurant_id = 2)
(2, 'Injera Dishes', 'Traditional Ethiopian injera meals'),
(2, 'Vegetarian Options', 'Plant-based Ethiopian dishes'),
(2, 'Meat Dishes', 'Ethiopian meat specialties'),
(2, 'Coffee Ceremony', 'Traditional Ethiopian coffee'),

-- Mama Oliech Restaurant Categories (restaurant_id = 3)
(3, 'Fish Dishes', 'Fresh fish prepared traditionally'),
(3, 'Luo Specialties', 'Traditional Luo community dishes'),
(3, 'Ugali & Vegetables', 'Staples with fresh vegetables'),
(3, 'Traditional Soups', 'Hearty traditional soups'),

-- Talisman Restaurant Categories (restaurant_id = 4)
(4, 'Starters', 'Appetizers and small plates'),
(4, 'Main Courses', 'Continental and fusion dishes'),
(4, 'Desserts', 'Sweet endings to your meal'),
(4, 'Wine List', 'Curated wine selection'),

-- Java House Categories (restaurant_id = 5)
(5, 'Coffee & Tea', 'Premium coffee and tea selection'),
(5, 'Breakfast', 'Morning meals and pastries'),
(5, 'Burgers & Sandwiches', 'Lunch and dinner options'),
(5, 'Salads', 'Fresh and healthy salads');

-- Insert sample data into MenuItems table (8 items per restaurant)
INSERT INTO MenuItems (restaurant_id, category_id, name, description, price) VALUES
-- Carnivore Restaurant Menu Items (restaurant_id = 1)
(1, 1, 'Beef Nyama Choma', 'Tender roasted beef served traditional style', 1200.00),
(1, 1, 'Goat Meat Nyama Choma', 'Succulent roasted goat meat', 1100.00),
(1, 2, 'Pork Ribs', 'Grilled pork ribs with BBQ sauce', 1300.00),
(1, 2, 'Crocodile Meat', 'Exotic grilled crocodile', 1500.00),
(1, 3, 'Ugali', 'Traditional maize meal accompaniment', 200.00),
(1, 3, 'Sukuma Wiki', 'Healthy collard greens', 250.00),
(1, 4, 'Tusker Beer', 'Kenyan premium lager', 350.00),
(1, 4, 'Dawa Cocktail', 'Famous Kenyan cocktail', 450.00),

-- Habesha Restaurant Menu Items (restaurant_id = 2)
(2, 5, 'Vegetarian Platter', 'Mixed vegetarian dishes on injera', 850.00),
(2, 5, 'Doro Wat', 'Spicy chicken stew with injera', 950.00),
(2, 6, 'Shiro', 'Chickpea stew - vegetarian option', 650.00),
(2, 6, 'Atakilt Wat', 'Cabbage, potato and carrot stew', 550.00),
(2, 7, 'Key Wat', 'Spicy beef stew', 900.00),
(2, 7, 'Tibs', 'Sautéed meat with vegetables', 1000.00),
(2, 8, 'Traditional Coffee', 'Ethiopian coffee ceremony for two', 600.00),
(2, 8, 'Spiced Tea', 'Traditional Ethiopian spiced tea', 200.00),

-- Mama Oliech Restaurant Menu Items (restaurant_id = 3)
(3, 9, 'Fried Tilapia', 'Whole fried tilapia with ugali', 800.00),
(3, 9, 'Fish Stew', 'Traditional Luo fish stew', 750.00),
(3, 10, 'Omena', 'Small fried fish with ugali', 600.00),
(3, 10, 'Aliya', 'Smoked meat traditional style', 900.00),
(3, 11, 'Ugali', 'Maize meal staple', 100.00),
(3, 11, 'Sukuma Wiki', 'Collard greens with tomatoes', 150.00),
(3, 12, 'Odi', 'Traditional chicken soup', 400.00),
(3, 12, 'Rabe', 'Traditional vegetable soup', 350.00),

-- Talisman Restaurant Menu Items (restaurant_id = 4)
(4, 13, 'Calamari', 'Crispy fried squid with garlic mayo', 950.00),
(4, 13, 'Beef Carpaccio', 'Thinly sliced beef with capers', 1200.00),
(4, 14, 'Grilled Nile Perch', 'Fresh perch with lemon butter', 1800.00),
(4, 14, 'Beef Fillet', 'Premium beef fillet with pepper sauce', 2200.00),
(4, 15, 'Chocolate Fondant', 'Warm chocolate cake with ice cream', 650.00),
(4, 15, 'Crème Brûlée', 'Classic vanilla custard dessert', 600.00),
(4, 16, 'South African Chenin Blanc', 'Premium white wine by glass', 450.00),
(4, 16, 'Kenyan Cabernet', 'Local red wine by glass', 400.00),

-- Java House Menu Items (restaurant_id = 5)
(5, 17, 'Cappuccino', 'Premium Kenyan coffee', 280.00),
(5, 17, 'Masala Chai', 'Spiced tea with milk', 200.00),
(5, 18, 'Full English Breakfast', 'Eggs, bacon, sausage, beans, toast', 850.00),
(5, 18, 'Continental Breakfast', 'Pastries, fruit, yogurt, coffee', 650.00),
(5, 19, 'Java Burger', 'Beef burger with cheese and fries', 750.00),
(5, 19, 'Club Sandwich', 'Triple decker chicken sandwich', 680.00),
(5, 20, 'Caesar Salad', 'Classic Caesar with chicken', 600.00),
(5, 20, 'Greek Salad', 'Fresh vegetables with feta', 550.00);

-- Insert sample data into Orders table (only for the 5 restaurants)
INSERT INTO Orders (restaurant_id, customer_id, order_type, status, total_amount) VALUES
(1, 1, 'delivery', 'fulfilled', 2850.00),
(2, 2, 'pickup', 'confirmed', 1800.00),
(3, 3, 'delivery', 'pending', 1650.00),
(4, 4, 'dine_in', 'fulfilled', 4200.00),
(5, 5, 'pickup', 'fulfilled', 1430.00);

-- Insert sample data into OrderItems table (using valid menu_item_ids)
INSERT INTO OrderItems (order_id, menu_item_id, quantity, unit_price, total_price) VALUES
-- Order 1: Carnivore Restaurant (menu_item_id 1-8)
(1, 1, 2, 1200.00, 2400.00),  
(1, 5, 1, 200.00, 200.00),    
(1, 6, 1, 250.00, 250.00),    
-- Order 2: Habesha Restaurant (menu_item_id 9-16)
(2, 9, 1, 850.00, 850.00),    
(2, 13, 1, 900.00, 900.00),   
(2, 16, 1, 200.00, 200.00),   

-- Order 3: Mama Oliech Restaurant (menu_item_id 17-24)
(3, 17, 2, 800.00, 1600.00), 
(3, 21, 1, 100.00, 100.00),   
(3, 22, 1, 150.00, 150.00),   

-- Order 4: Talisman Restaurant (menu_item_id 25-32)
(4, 25, 1, 950.00, 950.00),   
(4, 27, 2, 1800.00, 3600.00), 
(4, 29, 1, 650.00, 650.00),   

-- Order 5: Java House (menu_item_id 33-40)
(5, 33, 2, 280.00, 560.00),   
(5, 37, 1, 750.00, 750.00),   
(5, 39, 1, 600.00, 600.00);   

SELECT * FROM Users;
SELECT * FROM Orders;