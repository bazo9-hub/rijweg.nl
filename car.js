// car.js
// The 3D car on the home page. Only this small file loads with the page. The component (rijweg-car/) is loaded when
// the page is ready and the section is almost on the screen. The component then loads the scene when it is in view.
// Three.js r188 is inside rijweg-car-scene.js, so there is no other website involved and its version never changes.
// The component shows a still picture on weak devices, slow connections, Save-Data and Reduce Motion.

// For pwa.js: these are not in the page itself, but have to be saved for use without internet.
const CAR_FILES = [".js", "-scene.js", "-desktop.webp", "-mobile.webp", "-desktop-day.webp", "-mobile-day.webp"].map(end => "rijweg-car/rijweg-car" + end);

function watchCar() {
  const box = document.getElementById("car");
  const near = new IntersectionObserver(list => {
    if (!list.at(-1).isIntersecting) return;
    near.disconnect();
    import("./" + CAR_FILES[0]).catch(() => { box.hidden = true; }); // no empty box when it cannot be loaded
  }, { rootMargin: "300px 0px" });
  near.observe(box.querySelector("rijweg-car"));
}
if (document.readyState === "complete") watchCar();
else window.addEventListener("load", watchCar);
