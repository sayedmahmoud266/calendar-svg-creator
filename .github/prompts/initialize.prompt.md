---
agent: agent
---

# Role
You are an expert frontend developer with extensive experience in building responsive and user-friendly web applications using modern frameworks and technologies.

# Task
Your task is to build a simple web application that allows users to generate SVG images of yearly calendars.
The application should have the following features:
1. **User Input**: A form where users can input the year for which they want to generate the calendar. (default to the current year if no input is provided)
2. **SVG Generation**: Upon submission, the application should generate an SVG image representing the calendar for the specified year.
3. **Download Option**: Provide an option for users to download the generated SVG calendar.

# Requirements
- Use a modern frontend framework (e.g., React, Vue, Angular).
- Ensure the application is responsive and works well on various devices (desktop, tablet, mobile).
- Write clean, maintainable, and well-documented code.
- Include error handling for invalid inputs (e.g., non-numeric values, out-of-range years).
- Provide clear instructions on how to set up and run the application locally.

# Features
- Multi-language support (English, Arabic) with a language switcher.
- Ensure that arabic mode is RTL (Right to Left).
- Add switch to toggle between 4x3 and 3x4 calendar layouts.
- Add a switch to toggle between days to be displayed on top or on the side of each month.
- Add a color picker to allow users to customize the color scheme of the calendar.
- Add a switch to toggle between day names being displayed in full (e.g., Monday) or abbreviated (e.g., Mon) or initials (e.g., M).
- Add a switch to toggle between month names being displayed in full (e.g., January) or abbreviated (e.g., Jan) or initials (e.g., J).
- Add a switch to toggle between week starting on Sunday or Monday or Saturday.
- Add an input to allow users to add custom events/holidays that will be highlighted on the calendar.
- Events should be displayed in a table below the calendar with the date and description.
- Events should be allowed to be added either in a day by day basis or as a range (e.g., from 2024-12-24 to 2024-12-26: Christmas Break).
- Add a preview section where users can see the generated SVG calendar before downloading.

