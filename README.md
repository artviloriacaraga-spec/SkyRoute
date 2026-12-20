# SkyRoute Flight Simulator

A free, browser-based educational flight simulator prototype.

## Files
- `index.html` — main menu and simulator layout
- `style.css` — visual styling and responsive layout
- `simulator.js` — Three.js scene, simple aircraft, weather, controls, ATC voice, and passenger counter

## Run locally
1. Open this folder in Visual Studio Code.
2. Install the **Live Server** extension, or use another local static web server.
3. Right-click `index.html` and choose **Open with Live Server**.

The simulator imports Three.js from a public CDN, so an internet connection is needed while running.

## Deploy to Render
Create a GitHub repository and upload all four files. In Render, choose **New > Static Site**, connect the repository, set the branch to `main`, leave Build Command blank, and set Publish Directory to `.`.

## Notes
This is an educational arcade-style prototype. It is not a certified flight simulator and should not be used for real-world aviation training. ATC messages use the browser's speech synthesis where supported.
