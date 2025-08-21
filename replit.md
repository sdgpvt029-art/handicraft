# Overview

This is a modern, responsive e-commerce website template specifically designed for selling handmade and artisan crafts. The site features a clean, professional design with smooth animations and essential e-commerce functionality. It showcases various product categories including pottery, jewelry, textiles, wood crafts, art & decor, and leather goods. The template is built with vanilla HTML, CSS, and JavaScript, focusing on performance and user experience without heavy frameworks.

# User Preferences

Preferred communication style: Simple, everyday language.

# System Architecture

## Frontend Architecture
The application follows a modular component-based architecture using vanilla JavaScript with ES6 modules. The main entry point (`main.js`) orchestrates the initialization of various functional modules including header navigation, product display, shopping cart, search functionality, and carousel sliders. Each component is self-contained with its own JavaScript module and corresponding CSS file.

## CSS Architecture
The styling system uses CSS custom properties (CSS variables) for consistent theming and follows a structured import system. The CSS is organized into three main categories:
- **Base styles**: Global resets, typography, and CSS custom properties
- **Layout components**: Header and footer styling
- **Reusable components**: Product items, modals, sliders, and other UI elements
- **Page-specific styles**: Styles unique to individual pages

## Data Management
Product data is stored in a static JSON file (`data.json`) and loaded into localStorage for client-side management. The shopping cart functionality uses localStorage for persistence across browser sessions. This approach eliminates the need for a backend database while maintaining user data between visits.

## Component Communication
Components communicate through custom events and shared localStorage data. The cart system broadcasts updates via custom events, allowing other components to respond to cart changes. Product data is shared globally through localStorage after initial loading.

## Animation and Interactions
The site uses Glide.js for carousel functionality and custom CSS animations for interactive elements. Smooth transitions and hover effects are implemented throughout using CSS transitions and transforms. The design includes loading animations, modal overlays, and responsive image galleries.

# External Dependencies

## JavaScript Libraries
- **Glide.js (v3.6.0)**: Carousel and slider functionality for product displays and hero sections
- **Bootstrap Icons (v1.10.2)**: Icon set for UI elements like search, cart, and navigation

## Assets and Media
- **Unsplash API**: Product images are sourced from Unsplash for demonstration purposes
- **Custom fonts**: Uses system fonts (Arial, sans-serif) for optimal loading performance

## Browser APIs
- **localStorage**: For cart persistence and product data caching
- **Fetch API**: For loading product data from JSON files
- **CSS Grid and Flexbox**: For responsive layout systems
- **Intersection Observer**: For lazy loading and scroll animations (implemented in main.js)

The architecture is designed to be easily extensible, allowing for future integration with backend services, payment processors, or content management systems without major restructuring.