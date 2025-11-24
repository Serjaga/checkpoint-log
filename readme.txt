Checkpoint Log – Visitor Registration System
Version: 1.0.0
Author: Serjaga
Website: https://serjaga.github.io

====================================================================
OVERVIEW
====================================================================
"Checkpoint Log" is a lightweight, client-side web application for managing visitor registration during day and night shifts at security checkpoints, warehouses, construction sites, or similar facilities. 
All data is stored locally in the browser using localStorage—no server or database required.

This system allows authorized personnel to:
- Create day/night shifts by date
- Register visitor arrivals and departures
- Mark manual departures (e.g., visitors who left before logging in)
- Search, edit, and delete visitor records
- Export data to CSV for reporting
- Import data from compatible CSV files

Designed for simplicity, offline use, and mobile responsiveness.

====================================================================
FEATURES
====================================================================
✅ Dual-shift support: Day & Night  
✅ Auto-capitalization of full names (ФИО → Ivanov Ivan Ivanovich)  
✅ IIN validation (12-digit numeric ID, as used in Kazakhstan)  
✅ Real-time visitor tracking with arrival/departure timestamps  
✅ On-site duration calculation (e.g., "3h 25m")  
✅ Shift-based visitor grouping  
✅ Search by name or IIN  
✅ Editable fields (double-click to edit name, IIN, or time)  
✅ Export selected date ranges to CSV  
✅ Import from CSV (with basic format validation)  
✅ Fully responsive design (mobile, tablet, desktop)  
✅ Persistent data (saved in browser localStorage)  
✅ No external dependencies (pure HTML, CSS, JavaScript)

====================================================================
HOW TO USE
====================================================================
1. OPEN THE APPLICATION  
   Simply open `index.html` in any modern browser. No installation or internet connection required after download.

2. SELECT SHIFT TYPE  
   Click "Day" or "Night" to switch between shift modes.

3. ADD A SHIFT  
   - Click "Add Shift"  
   - Select a date  
   - Click "Confirm"  
   A new shift will be created and automatically activated.

4. REGISTER A VISITOR  
   - Enter Full Name (ФИО) and 12-digit IIN  
   - Click "Add Visitor" (for arrivals) or "Add Departed" (for visitors who already left)  
   - Visitor appears in the list with current time as arrival/departure

5. MARK DEPARTURE  
   - Click on a visitor card to expand it  
   - Click "Mark Departure" to log exit time

6. EDIT DATA  
   - Double-click on name, IIN, or time fields to edit  
   - Press Enter to save, Esc to cancel  
   - Clearing a name will delete the visitor

7. EXPORT TO CSV  
   - Click "Export"  
   - Select a date range  
   - Click "Export" → File downloads automatically  
   Format: Date, Shift, Full Name, IIN, Arrived, Departed, Time on Site

8. IMPORT FROM CSV  
   - Click "Import"  
   - Select a previously exported (or compatible) CSV file  
   - Click "Import"  
   Note: Only rows with valid 12-digit IIN and recognizable dates will be imported.

9. SEARCH & NAVIGATE  
   - Use the date picker under "Shifts" to find past shifts  
   - Use the search box to filter visitors by name or IIN  
   - Toggle the shift list visibility by clicking the arrow hint

====================================================================
FILE STRUCTURE
====================================================================
checkpoint-log/
├── index.html          — Main application page
├── assets/
│   ├── css/
│   │   └── style.css   — Stylesheet (responsive design)
│   └── js/
│       └── main.js     — Core logic (shifts, visitors, export/import)
└── documentation.txt   — This file

====================================================================
BROWSER SUPPORT
====================================================================
- Google Chrome (latest)
- Mozilla Firefox (latest)
- Microsoft Edge (Chromium-based)
- Safari 14+
- Mobile browsers (iOS Safari, Android Chrome)

Note: Requires support for localStorage, ES6+, and basic CSS Flex/Grid.

====================================================================
LIMITATIONS & NOTES
====================================================================
⚠️ All data is stored in the browser’s localStorage.  
   - Clearing browser history/cache will delete all records.  
   - Data is not shared across devices or browsers.

⚠️ CSV Import Requirements:  
   - Must include these exact headers:  
     "Date", "Shift", "Full Name", "IIN", "Arrived", "Departed"  
   - "Date" must be in YYYY-MM-DD or DD.MM.YYYY format  
   - "Shift" must contain "Day" or "Night"  
   - "IIN" must be exactly 12 digits  
   - Times must be in HH:MM format (e.g., 14:30)

⚠️ Exported CSV uses UTF-8 with BOM for Excel compatibility.

⚠️ No user authentication or multi-user support—designed for single-operator use.

====================================================================
CUSTOMIZATION
====================================================================
To modify colors or layout:
- Edit `assets/css/style.css`  
To adjust logic or add features:
- Edit `assets/js/main.js`  

All code is clean, commented, and modular for easy extension.

====================================================================
SUPPORT
====================================================================
For bug reports or feature requests, contact the author via Envato profile.
Support is provided through the comments section of the item page on CodeCanyon.
© 2025 Serjaga. All rights reserved.
License: Envato Regular or Extended License