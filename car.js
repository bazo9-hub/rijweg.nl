// car.js
// The 3D car at the top of the home page. The still picture (car.css) is there at once. This small file loads the
// component (rijweg-car/) after the page has loaded and the browser has a quiet moment, and only while the hero is on or
// near the screen. The moving car starts in the pose of the picture and takes its place.
// Three.js r188 is inside rijweg-car-scene.js, so there is no other website involved and its version never changes.
// On weak devices, slow connections, Save-Data and Reduce Motion the component does nothing: the picture stays.

// For pwa.js: these are not in the page itself, but have to be saved for use without internet.
const CAR_FILES = ["rijweg-car.js", "rijweg-car-scene.js", "hero-wide-day.webp", "hero-wide-night.webp", "hero-tall-day.webp", "hero-tall-night.webp"].map(file => "rijweg-car/" + file);

function watchCar() {
  delete document.documentElement.dataset.away; // the page itself hides or shows the hero now
  const near = new IntersectionObserver(list => {
    if (!list.at(-1).isIntersecting) return;
    near.disconnect();
    delete window.__THREE__; // see arnhem/main.js
    import("./" + CAR_FILES[0]).catch(() => {}); // the picture stays
  }, { rootMargin: "300px 0px" });
  near.observe(document.getElementById("car"));
}
const whenQuiet = () => window.requestIdleCallback ? requestIdleCallback(watchCar, { timeout: 2000 }) : setTimeout(watchCar, 300);
if (document.readyState === "complete") whenQuiet();
else window.addEventListener("load", whenQuiet);
