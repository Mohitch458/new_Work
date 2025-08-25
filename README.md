# EduConnect - Educational Platform

A complete educational platform built with vanilla JavaScript, HTML, and CSS. This application provides separate dashboards for teachers and students with features like attendance tracking, notes sharing, and performance monitoring.

## Features

### Teacher Dashboard
- View and manage subjects
- Take attendance for classes
- Upload and manage study materials/notes
- View student performance and attendance reports

### Student Dashboard
- View enrolled subjects
- Check attendance records
- Access study materials and notes
- Track personal performance

## Technologies Used

- **Frontend**: HTML5, CSS3, JavaScript (ES6+)
- **Storage**: LocalStorage for data persistence
- **Icons**: Font Awesome
- **Styling**: Custom CSS with CSS Variables for theming
- **Responsive Design**: Works on desktop and tablet devices

## Getting Started

### Prerequisites

- A modern web browser (Chrome, Firefox, Safari, Edge)
- No server or database setup required (runs entirely in the browser)

### Installation

1. Clone the repository:
   ```bash
   git clone https://github.com/yourusername/educonnect.git
   cd educonnect
   ```

2. Open the project in your preferred code editor.

### Running the Application

1. Simply open the `index.html` file in your web browser to get started.
   - For teachers, use the following demo credentials:
     - Email: teacher@example.com
     - Password: password123
   - For students, use the following demo credentials:
     - Email: student@example.com
     - Password: password123

2. Alternatively, you can use any local web server to serve the files. For example, using Python's built-in server:
   ```bash
   # Python 3
   python -m http.server 8000
   ```
   Then open `http://localhost:8000` in your browser.

## Project Structure

```
educonnect/
├── index.html          # Landing page
├── login.html          # Login/Signup page
├── teacher-dashboard.html  # Teacher dashboard
├── student-dashboard.html  # Student dashboard
├── css/
│   └── style.css       # Main stylesheet
├── js/
│   ├── auth.js         # Authentication logic
│   ├── teacher.js      # Teacher dashboard functionality
│   └── student.js      # Student dashboard functionality
└── assets/             # Images and other static files
```

## Usage

### For Teachers
1. Log in with your teacher account
2. View your subjects or add new ones
3. Take attendance for your classes
4. Upload study materials and notes
5. Monitor student performance

### For Students
1. Log in with your student account
2. View your enrolled subjects
3. Check your attendance records
4. Access study materials and notes
5. Track your performance

## Data Persistence

All data is stored in the browser's localStorage, which means:
- Data persists between sessions
- Data is specific to the browser/device
- Clearing browser data will reset the application

## Demo Accounts

**Teacher Account:**
- Email: teacher@example.com
- Password: password123

**Student Account:**
- Email: student@example.com
- Password: password123

## Browser Compatibility

This application is tested and works on:
- Google Chrome (latest)
- Mozilla Firefox (latest)
- Microsoft Edge (latest)
- Safari (latest)

## Contributing

Contributions are welcome! Please feel free to submit a Pull Request.

## License

This project is licensed under the MIT License - see the [LICENSE](LICENSE) file for details.

## Acknowledgments

- Font Awesome for the icons
- Google Fonts for typography
- All contributors who helped in testing and development
