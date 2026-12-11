# Responsive Restaurant Website

A fully responsive website for **Touché**, a fictional café and restaurant in Los Angeles, built with plain HTML, CSS and JavaScript (no frameworks).

**Live demo:** https://rama-alaqra.github.io/responsive-restaurant-website/

**Video walkthrough:** [Watch on YouTube](https://www.youtube.com/watch?v=d5xVrHndsgw)

## Features

- **Responsive layout**, mobile first: works on phones, tablets and desktops (tested at 390px, 768px and 1440px wide)
- **Navigation** that turns solid on scroll, highlights the section you're in, and collapses into a hamburger menu on small screens
- **Menu with category filters**: All, Breakfast, Lunch, Sweets and Coffee
- **Featured dishes carousel**: swipe on touch screens, arrow buttons on desktop
- **Reservation form** with validation (name, phone, email, date from today on, opening hours) and a confirmation message
- **Event cards** whose "Reserve" buttons fill in the event's date and time on the booking form
- **Testimonials slider** with arrows, dots and swipe
- **Newsletter sign-up** with email validation
- **Photo gallery** in a masonry layout with a lightbox (keyboard arrows and Esc work)
- **Live OpenStreetMap** embed, a back-to-top button and an auto-updating footer year
- Accessibility: skip link, visible keyboard focus, labelled controls, and reduced motion respected

## Built with

- HTML5 and CSS3 (Flexbox, Grid, `clamp()`, media queries)
- Vanilla JavaScript
- Font Awesome icons, Playfair Display and Lato fonts

## Project structure

```
index.html
assets/
  CSS/style.css     all styles
  CSS/all.min.css   Font Awesome
  js/main.js        interactions
  IMAGES/           photos
  webfonts/         Font Awesome fonts
```

## Run locally

Clone the repo and open `index.html` in a browser. No build step needed.

> This is a portfolio project. The reservation and newsletter forms run in the browser only and don't send data anywhere.
