# 🎓 College Rank Explorer

A modern, fast, and responsive **WBJEE College Rank Explorer** built with **React**. The application enables students to search, filter, and explore WBJEE counselling data efficiently using an intuitive interface.

## 🚀 Live Demo

> https://notyourcollege.in

---

## 📸 Preview

> <p align="center">
  <img src="assets/homepage.png" width="900" alt="College Rank Explorer">
</p>

# ✨ Features

- 🔍 Instant search across colleges and programs
- 🎯 Multi-select filters
- 🏛 Filter by Institute
- 📚 Filter by Program
- 🔁 Filter by Round
- 🎫 Filter by Seat Type
- 📍 Filter by Quota
- 👥 Filter by Category
- 🌙 Dark Mode
- ☀️ Light Mode
- 💾 Theme preference saved locally
- 📄 Pagination for smooth browsing
- 📱 Fully responsive design
- ⚡ Fast client-side filtering
- 🚫 No backend required
- 🌐 No external API calls
- 📦 Data stored locally inside the project

---

# 📊 Dataset

- **Counselling:** WBJEE
- **Records:** 1800
- **Data Source:** Local JSON dataset
- **Backend:** None

The application is completely client-side and works without any external database or API.

---

# 🛠 Tech Stack

- React
- JavaScript (ES6+)
- CSS3
- Create React App

---

# # 📂 Project Structure

```
College-Rank-Explorer/
│
├── assets/
│   └──homepage.png                  
│
├── public/
│   └── index.html                  
│
├── src/
│   ├── components/
│   │   ├── DataTable.jsx           
│   │   ├── SearchBar.jsx           
│   │   └── Slicer.jsx              
│   │
│   ├── data/
│   │   └── colleges.json           
│   │
│   ├── App.css                     
│   ├── App.jsx                     
│   ├── index.css                   
│   └── index.js                    
│
├── .gitignore                      
├── package.json                     
├── package-lock.json               
├── README.md                       
└── yarn.lock                       
```

---

# ⚙️ Installation

Clone the repository

```bash
git clone https://github.com/baibhavtibrewal/College-Rank-Explorer.git
```

Go to the project directory

```bash
cd College-Rank-Explorer
```

Install dependencies

```bash
npm install
```

Start the development server

```bash
npm start
```

The application will run at

```
http://localhost:3000
```

---

# 📦 Production Build

Generate an optimized production build

```bash
npm run build
```

The production-ready files will be created inside the `build/` directory.

---

# 🌐 Deployment

This project can be deployed on:

- Netlify
- Cloudflare Pages
- Vercel
- GitHub Pages
- Firebase Hosting

### Netlify Settings

| Setting | Value |
|---------|-------|
| Build Command | `npm run build` |
| Publish Directory | `build` |

---

# 🎯 Filters

The application currently supports filtering by:

- Round
- Institute
- Program
- Seat Type
- Quota
- Category

Each filter supports:

- Multi-selection
- Select All
- Deselect All

---

# 🎨 UI Highlights

- Modern minimal interface
- Responsive layout
- Dark & Light themes
- Sticky table header
- Smooth scrolling
- Consistent typography
- Optimized spacing
- Fast rendering

---

# 📌 Future Improvements

- Export filtered results to CSV
- Advanced search
- Rank range slider
- Bookmark colleges
- College comparison
- Cutoff trend visualization
- Mobile filter drawer
- Year-wise counselling data

---

# 🤝 Contributing

Contributions, issues, and feature requests are welcome.

Feel free to fork the repository and submit a pull request.

---

# 📄 License

This project is licensed under the MIT License.

---

# 👨‍💻 Author

**Baibhav Tibrewal**

GitHub: https://github.com/baibhavtibrewal

---

## ⭐ If you found this project useful, consider giving it a star on GitHub!