# Calendar SVG Creator 📅

A modern, feature-rich web application for generating customizable yearly calendar SVG images. Built with React and Vite.

**Live app:** https://sayedmahmoud266.github.io/calendar-svg-creator/

![Calendar SVG Creator](./public/calendar.svg)

## ✨ Features

### Core Functionality
- **Year Input**: Generate calendars for any year between 1900-2100 (defaults to 2027)
- **SVG Generation**: Creates high-quality, scalable vector graphics calendars
- **Download Options**: Export calendars as SVG, PNG (HD to 8K), or print-ready PDF (A3, A4, A5; portrait, landscape, or automatic orientation at 300 DPI)
- **Live Preview**: See changes in real-time before downloading; the options sit in a sidebar next to the preview, so you never have to scroll between them (on phones the preview sits on top)
- **Fit to Screen / Fit to Width**: Show the whole calendar at once, or fill the width to look at the details
- **Remembers Your Choices**: All options and events are saved in the browser and restored after a refresh; a Reset button restores the defaults (keeping events)

### Customization Options

#### Layout & Design
- **4×3 or 3×4 Layouts**: Choose between 4 columns × 3 rows or 3 columns × 4 rows
- **Day Position**: Display day names on top or on the side of each month
- **Space Between Months**: Shrink the gaps between the months, all the way down to none, for a more compact calendar
- **Space Around the Year**: Shrink the space above and below the year title
- **Subtitle**: Optional line of text between the year and the months, with its own size slider
- **Footer**: A small line at the very bottom of the image or page (by default "Designed by sayedmahmoud266.github.io/calendar-svg-creator"); change the text, size, or turn it off
- **Color Picker**: Customize the calendar's color scheme to match your preferences
- **Responsive Design**: Works seamlessly on desktop, tablet, and mobile devices

#### Text Formatting
- **Day Names**: Display as full (Monday), abbreviated (Mon), or initials (M)
- **Month Names**: Display as full (January), abbreviated (Jan), or initials (J)
- **Week Start**: Begin weeks on Saturday (default), Sunday, or Monday
- **High Visibility**: Sliders to make the day numbers, day names, and month names larger (up to 180%) and bolder, plus an option to print the numbers in pure black, for anyone who finds the default text too small
- **Calendar Font**: Choose from bundled Arabic + Latin fonts (Cairo, Tajawal, IBM Plex Sans Arabic, Almarai, Amiri, El Messiri) or the system font; the font is embedded in downloaded files

#### Events & Holidays
- **Public Holiday Lists**: Add the public holidays of **Egypt**, **Saudi Arabia**, or a list of **international** days in one click; untick any you don't want first
- **Any Year**: Holidays are stored as rules (fixed dates, Hijri dates via the Umm al-Qura calendar, and Easter-based dates such as Sham El-Nessim), so dates are calculated for whichever year you pick and update automatically when you change it
- **Custom Events**: Add events and holidays that will be highlighted on the calendar
- **Date Ranges**: Support for both single-day events and multi-day ranges
- **Event Table**: View all events in an organized table below the editor
- **Events Table in the Calendar**: Optionally print the year's events and holidays as a table under the months
- **Notes Table**: Optionally add an empty table at the bottom for handwritten dates or notes, with adjustable rows, columns, and title
- **Visual Highlighting**: Events appear highlighted on the calendar grid

### Internationalization
- **Multi-language Support**: Full support for English and Arabic
- **RTL Support**: Proper right-to-left layout for Arabic language
- **Arabic Numerals**: In Arabic mode, the calendar, dates, and labels use Arabic digits (٠١٢٣٤٥٦٧٨٩)
- **Language Switcher**: Easy toggle between languages
- **Language Detection**: On first visit the app uses the browser's preferred language; once you pick one, your choice is remembered

## 🚀 Getting Started

### Prerequisites
- Node.js (version 16 or higher)
- npm or yarn

### Installation

1. Clone the repository:
```bash
git clone https://github.com/sayedmahmoud266/calendar-svg-creator.git
cd calendar-svg-creator
```

2. Install dependencies:
```bash
npm install
```

3. Start the development server:
```bash
npm run dev
```

4. Open your browser and navigate to `http://localhost:5173`

## 📦 Building for Production

To create a production-ready build:

```bash
npm run build
```

The optimized files will be generated in the `dist` directory.

To preview the production build:

```bash
npm run preview
```

The preview is served at `http://localhost:4173/calendar-svg-creator/`, the same path as on GitHub Pages.

## 🌐 Deployment (GitHub Pages)

Every push to `main` builds the app and publishes it to GitHub Pages through the workflow in `.github/workflows/deploy.yml`.

One-time setup: in the repository on GitHub, go to **Settings → Pages → Build and deployment** and set **Source** to **GitHub Actions**.

The site path is set by `base` in `vite.config.js`. If the repository is renamed or the app moves to a custom domain, update it there.

## 🎨 Usage

The options are in a sidebar with three tabs; the preview next to it updates as you change them.

1. **Calendar tab**: Set the year and the first day of the week, the layout (4×3 or 3×4), where the day names go, the font and name formats, text size and boldness (High Visibility), colors and style, and the optional events and notes tables
2. **Events & Holidays tab**: (Optional) Pick a public holiday list (Egypt, Saudi Arabia, International) and add it, and/or add your own events
3. **Download tab**: Pick the PNG quality and the PDF page size and orientation
4. **Download**: Save your calendar as SVG, PNG, or PDF with the buttons above the preview

## 🌍 Multi-language Support

The application supports:
- **English** (LTR - Left to Right)
- **Arabic** (RTL - Right to Left)

Use the language selector in the customization panel to switch between languages.

## 🛠️ Technology Stack

- **React 18**: Modern React with hooks
- **Vite**: Fast build tool and development server
- **CSS3**: Custom styling with responsive design
- **SVG**: Scalable vector graphics for high-quality output
- **jsPDF**: PDF export (loaded only when a PDF is downloaded)

## 📁 Project Structure

```
calendar-svg-creator/
├── public/
│   └── calendar.svg          # App icon
├── src/
│   ├── components/
│   │   ├── CalendarSVG.jsx   # SVG calendar generation
│   │   ├── ControlPanel.jsx  # Customization controls
│   │   ├── ControlPanel.css
│   │   ├── EventsManager.jsx # Events management
│   │   ├── EventsManager.css
│   │   ├── PreviewSection.jsx # Preview and download
│   │   └── PreviewSection.css
│   ├── data/
│   │   └── holidays.js       # Public holiday lists (rules + sources)
│   ├── utils/
│   │   ├── calendarUtils.js  # Calendar logic utilities
│   │   ├── holidayUtils.js   # Holiday date calculation (Hijri, Easter)
│   │   └── storage.js        # Saved options (localStorage) and language detection
│   ├── fonts.js              # Calendar font list, loading and embedding
│   ├── translations.js       # Language translations
│   ├── App.jsx              # Main application component
│   ├── App.css
│   ├── main.jsx             # Application entry point
│   └── index.css            # Global styles
├── index.html
├── package.json
├── vite.config.js
└── README.md
```

## 🎯 Key Components

### CalendarSVG
Generates the SVG representation of the calendar based on provided configurations.

### ControlPanel
The options in the sidebar's Calendar and Download tabs (layout, colors, text, extra tables, and download settings). The sidebar itself, with its tabs and language selector, is in `App.jsx`.

### EventsManager
Handles adding, displaying, and removing custom events, and adding whole public holiday lists at once.

> **Note on holiday dates:** Islamic holidays are calculated with the Umm al-Qura calendar (Saudi Arabia's official calendar) and can differ by a day from moon-sighting announcements. Governments also sometimes move holidays to another weekday by decree (Egypt often moves them to Thursday). Edit `src/data/holidays.js` to change the lists.

### PreviewSection
Displays the live preview of the calendar (fit to screen or to width) and provides download functionality.

## 🤝 Contributing

Contributions are welcome! Please feel free to submit a Pull Request.

## 📄 License

This project is open source and available under the [MIT License](LICENSE).

## 🙏 Acknowledgments

- Built with [React](https://react.dev/)
- Powered by [Vite](https://vitejs.dev/)
- Icons and design inspired by modern UI principles

## 📧 Contact

For questions or feedback, please open an issue on GitHub.

---

Made with ❤️ by [Sayed Mahmoud Sayed](https://sayedmahmoud266.website)
