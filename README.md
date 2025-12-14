# 🍬 Sweet Shop Inventory Management System

### 💡 Clear Explanation of the Project

**"Sweet Shop" is a modern, full-stack application designed to replace manual inventory tracking with a real-time, digital system, showcasing my skills in web development and data security.**

I built this project to gain practical experience with full-stack architecture, focusing on two key pillars: robust **User Authentication** and efficient **Product Management**.

The system is defined by its two user roles:

1.  **Users (Customers):** Can browse the entire sweet catalog, view prices and stock levels, utilize filtering features, and simulate purchases, which automatically reduces the quantity in the database.
2.  **Admins (Shop Owners):** Possess **Role-Based Access Control (RBAC)** to manage the complete inventory lifecycle: adding new products with direct picture uploads, updating details, restocking, and deleting items.

---

### 🏛️ The Architecture: MERN Stack

The application is built using the **MERN** stack, which provides a fast, integrated, and JavaScript-centric environment.

| Component | Technology | Purpose |
| :--- | :--- | :--- |
| **M** | **MongoDB** | The non-relational database used to store all application data, including users and inventory. Crucially, it stores the Base64 image data directly within the product documents. |
| **E** | **Express.js** | The backend framework that sits atop Node.js, handling routing, API request processing, and protecting sensitive routes with middleware. |
| **R** | **React** | The frontend library used to build the single-page, dynamic user interface (UI), including the dashboard, forms, and product display cards. |
| **N** | **Node.js** | The JavaScript runtime environment that executes the backend server code, providing a scalable and efficient environment for handling requests. |



### 🔑 Key Technical Highlights

The system demonstrates proficiency in several advanced topics:

* **Role-Based Access Control (RBAC):** All administrative API endpoints (`POST`, `PUT`, `DELETE /api/sweets`) are strictly protected using JWT verification and role middleware (`restrictTo('admin')`).
* **Database-level Image Storage (Base64):** Instead of saving files to the server disk, images are converted to a Base64 string on the frontend using the `FileReader` API and stored directly in MongoDB.
* **Payload Management:** To accommodate large Base64 image payloads, the Express server's JSON body size limit was explicitly increased to **50mb**, resolving the common `413 Payload Too Large` error.
* **Structured Error Handling:** Implementation of a dedicated `CustomError` class ensures that all backend errors provide accurate HTTP status codes (e.g., 401, 404, 500) for cleaner debugging and client-side feedback.
* **Real-time Filtering:** The backend dynamically constructs Mongoose queries from frontend parameters (`category`, `minPrice`, `maxPrice`) to provide immediate, relevant search results on the dashboard.

---

### 🚀 Detailed Instructions on How to Set Up and Run the Project

This section details all the steps needed for a developer to get the application running on their local machine.

#### Prerequisites

Before you begin, ensure you have the following installed:

* **Node.js** (LTS version recommended)
* **npm** (Node Package Manager, installed with Node.js)
* **MongoDB** (A local instance or a cloud service like MongoDB Atlas)

#### 1. Backend Setup

1.  **Navigate to the backend directory:**
    ```bash
    cd backend
    ```

2.  **Install dependencies:**
    ```bash
    npm install
    ```

3.  **Create a `.env` file** in the `backend` directory and add your configuration variables:
    ```env
    # MongoDB Connection String
    MONGO_URI="YOUR_MONGODB_CONNECTION_STRING"

    # JWT Secret for Auth Tokens (Change this to a strong, random value!)
    JWT_SECRET="YOUR_JWT_SECRET_KEY"
    JWT_EXPIRES_IN=1d

    # Port for the server
    PORT=5000 
    ```

4.  **Start the backend server:**
    ```bash
    npm start
    ```
    The server will run on `http://localhost:5000`.

#### 2. Frontend Setup

1.  **Navigate to the frontend directory (in a new terminal window):**
    ```bash
    cd frontend
    ```

2.  **Install dependencies:**
    ```bash
    npm install
    ```

3.  **Create a `.env` file** in the `frontend` directory:
    ```env
    # API base URL pointing to the backend
    VITE_BACKEND_URL=http://localhost:5000/api
    ```

4.  **Start the frontend application:**
    ```bash
    npm run dev
    ```
    The frontend will typically run on `http://localhost:5173`.

---

### 📸 Screenshots of Final Application

#### 1. Registration Page
![Registration Page](screenshots-images/register.png)

#### 2. Admin Dashboard View
![Admin Dashboard](screenshots-images/dashboard_admin.png)

#### 3. Adding sweet Form Page
![Adding New sweet Form Page](screenshots-images/AddingPage_admin.png)

#### 4. User Dashboard View
![User Dashboard](screenshots-images/dashboard_user.png)

---

### 🤖 My AI Usage (Gemini Flash 2.5)

I relied heavily on the Google Gemini model throughout this project, particularly in areas where I faced significant difficulty or needed to adhere to technical best practices. Its assistance was mandatory for the following tasks:

* **Solving Complex Bug Logs:** I encountered detailed traceback errors during server setup, authentication, and database interaction (e.g., `AuthService.register is not a function`, `TypeError: next is not a function`, and the crucial `413 Payload Too Large` error). The AI's ability to quickly diagnose the root cause (like a missing Mongoose query or the need to increase the Express JSON body limit) was critical to keeping development moving.
* **Structuring and Best Practices:** The AI helped structure the project with standard engineering patterns, such as implementing Mongoose middleware hooks and defining a dedicated `CustomError` utility for robust error handling across the backend.
* **CSS Design and Layout:** As I am not a frontend design expert, I utilized the AI to help generate clean, responsive CSS components and provided guidance on layout to ensure the application was visually appealing.
* **Database-level Image Upload Logic:** The most complex task was implementing the image upload logic, including switching from file system storage (Multer) to the **Base64** method for storing pictures directly in the MongoDB document, which required precise logic using the `FileReader` API on the frontend.