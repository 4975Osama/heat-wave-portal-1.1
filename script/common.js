document.getElementById("toggle-window").addEventListener("click", function() {
    var toggleFrame = document.getElementById("toggleFrame");
    toggleFrame.style.display = (toggleFrame.style.display === "none" || toggleFrame.style.display === "") ? "block" : "none";
});
document.getElementById("toggle-window1").addEventListener("click", function() {
    var toggleFrame = document.getElementById("toggleFrame2");
    toggleFrame.style.display = (toggleFrame.style.display === "none" || toggleFrame.style.display === "") ? "block" : "none";
});


// ---------------------------------------------------------------------enlarge img--------------------------------------------------------------------------------

document.addEventListener('DOMContentLoaded', function () {
    const images = document.querySelectorAll('.enlargeable');
    const overlay = document.getElementById('overlay');
    const fullscreenImg = document.getElementById('fullscreen-img');
    const closeBtn = document.querySelector('.close-btn');

    images.forEach(img => {
      img.addEventListener('click', function ( ) {
        overlay.style.display = 'block';
        fullscreenImg.src = this.src;
      });
    });

    closeBtn.addEventListener('click', function () {
      overlay.style.display = 'none';
    });

    overlay.addEventListener('click', function (event) {
      if (event.target === overlay) {
        overlay.style.display = 'none';
      }
    });
  });
  function toggleEnlarge() {
const tableContainer = document.getElementById('table');
tableContainer.classList.toggle('enlarged');
}
document.getElementById('enlarge-button').addEventListener('click', toggleEnlarge);
// ------------------------------------------------------------------------------------------------------------------------------------------------------------------------
