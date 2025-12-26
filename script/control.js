document.addEventListener('DOMContentLoaded', function () {
  const enlargeIcons = Array.from(document.querySelectorAll('.enlarge-icon'));
  const allDivs = document.querySelectorAll('.grid-item');
  const gridContainer = document.querySelector('.grid-container');
  const topTag = document.getElementById('top-tag');
  const topTag2 = document.getElementById('top-tag2');

  const originalTagPositions = {
    topTag: {
      left: '13vw',
      top: '10vh',
      position: 'fixed'
    },
    topTag2: {
      left: '43vw',
      top: '10vh',
      position: 'fixed'
    }
  };

  const grid4 = document.getElementById('grid4');
  const originalGrid4Styles = {
    position: 'absolute',
    top: '2%',
    left: '65vw',
    width: '32.4%',
    height: ' 41.4%'
  };

  const originalLegendStyles = {};

  const mapContainers = {
    'mapbox-map': map,
    'map2': map2,
  };

  function storeLegendStyles() {
    document.querySelectorAll('img[id$="-legend"], img[id="legend-t"]').forEach(legend => {
      if (legend) {
        originalLegendStyles[legend.id] = {
          position: window.getComputedStyle(legend).position,
          zIndex: window.getComputedStyle(legend).zIndex,
          bottom: window.getComputedStyle(legend).bottom,
          height: window.getComputedStyle(legend).height,
          width: window.getComputedStyle(legend).width,
          right: window.getComputedStyle(legend).right,
          display: window.getComputedStyle(legend).display
        };
      }
    });
  }

  storeLegendStyles();

  function resizeMapInContainer(container) {
    Object.entries(mapContainers).forEach(([id, mapInstance]) => {
      const mapElement = container.querySelector(`#${id}`);
      if (mapElement && mapInstance) {
        requestAnimationFrame(() => {
          mapInstance.resize();
        });
        setTimeout(() => {
          mapInstance.resize();
        }, 500);
      }
    });
  }

  function resetLegendAndMap(container) {
    if (container.id !== 'grid4') {
      const legend = container.querySelector('img[id$="-legend"], img[id="legend-t"]');
      if (legend && originalLegendStyles[legend.id]) {
        Object.assign(legend.style, originalLegendStyles[legend.id]);
      }

      resizeMapInContainer(container);
    }
  }

  function resetEnlargedDiv() {
    const enlargedDiv = document.querySelector('.grid-item.enlarged');
    if (enlargedDiv) {
      gridContainer.style.marginTop = '80px';
      enlargedDiv.classList.remove('enlarged');

      allDivs.forEach(div => {
        div.style.display = 'block';
      });

      if (enlargedDiv.id === 'grid4') {
        Object.assign(enlargedDiv.style, originalGrid4Styles);

        const tempImg = enlargedDiv.querySelector('#temp-img');
        if (tempImg) {
          Object.assign(tempImg.style, {
            width: '100%',
            height: '100%',
            objectFit: 'fill',
            display: 'block'
          });
        }
      } else {
        enlargedDiv.style = '';
        resetLegendAndMap(enlargedDiv);
      }

      if (topTag) Object.assign(topTag.style, originalTagPositions.topTag);
      if (topTag2) Object.assign(topTag2.style, originalTagPositions.topTag2);
    }
  }

  function enlargeDiv(parentDiv) {
    allDivs.forEach(div => {
      if (div !== parentDiv) div.style.display = 'none';
    });

    gridContainer.style.marginTop = '0';
    parentDiv.classList.add('enlarged');

    if (parentDiv.id === 'grid4') {
      Object.assign(parentDiv.style, {
        position: 'relative',
        top: '80px',
        left: '1vw',
        width: '98vw',
        height: 'calc(98vh - 80px)',
        display: 'flex',
        justifyContent: 'center',
        alignItems: 'center',
        background: '#fff',
        zIndex: '1'
      });

      const tempImg = parentDiv.querySelector('#temp-img');
      if (tempImg) {
        Object.assign(tempImg.style, {
          width: '100%',
          height: '100%',
          objectFit: 'fill',
        });
      }
    } else {
      Object.assign(parentDiv.style, {
        position: 'fixed',
        top: '80px',
        left: '0',
        width: '100vw',
        height: 'calc(100vh - 80px)',
        zIndex: '1052'
      });

      const legend = parentDiv.querySelector('img[id$="-legend"], img[id="legend-t"]');
      if (legend) {
        Object.assign(legend.style, {
          position: 'absolute',
          zIndex: '3',
          bottom: '5vh',
          height: '3vh',
          width: '28vw',
          right: '68vw',
        });
      }

      resizeMapInContainer(parentDiv);
    }

    if (topTag) topTag.style.left = '46vw';
    if (topTag2) topTag2.style.top = '7.8vh';
  }

  function debounce(func, wait = 200) {
    let timeout;
    return function (...args) {
      clearTimeout(timeout);
      timeout = setTimeout(() => func.apply(this, args), wait);
    };
  }

  enlargeIcons.forEach(icon => {
    icon.addEventListener('click', function () {
      const parentDiv = this.parentElement;
      const isCurrentlyEnlarged = parentDiv.classList.contains('enlarged');

      if (isCurrentlyEnlarged) {
        resetEnlargedDiv();
      } else {
        enlargeDiv(parentDiv);
      }
    });
  });

  document.addEventListener('keydown', function (event) {
    if (event.key === 'Escape') {
      resetEnlargedDiv();
    }
  });

  window.addEventListener('resize', debounce(() => {
    const enlargedDiv = document.querySelector('.grid-item.enlarged');
    if (enlargedDiv) {
      if (enlargedDiv.id !== 'grid4') {
        resizeMapInContainer(enlargedDiv);
      }
      enlargeDiv(enlargedDiv);
    }
  }));
});
