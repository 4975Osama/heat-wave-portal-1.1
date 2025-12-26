// Mapbox access token
mapboxgl.accessToken = 'pk.eyJ1IjoiemVlc2hhbjEwIiwiYSI6ImNtMXN0YXVhbTBhYnIybHNhOHRheHRwOWoifQ.vgmSlaE3lAnZPy59Ni7SkQ';

// Initialize Mapbox map
const map = new mapboxgl.Map({
  container: 'mapbox-map',
  style: 'mapbox://styles/mapbox/streets-v12',
  center: [70, 30],
  zoom: 4.5
});

// Temperature layers data
const temperatureLayers = [
  'neoc_proj_airtemp_global_20250101',
  'neoc_proj_airtemp_global_20250201',
  'neoc_proj_airtemp_global_20250301',
  'neoc_proj_airtemp_global_20250401',
  'neoc_proj_airtemp_global_20250501',
  'neoc_proj_airtemp_global_20250601'
];

const geoServerProdURL = 'http://172.18.7.21:8080/geoserver';

let tempMonthIndex = 0;
let tempInterval = null;
let isTempPlaying = false;

// Function to add WMS temperature layers to the map
function cycleTemperatureLayers() {
  temperatureLayers.forEach(layerId => {
    const wmsUrl = `${geoServerProdURL}/neoc_projections/wms?service=WMS&version=1.3.0&request=GetMap&layers=neoc_projections:${layerId}&bbox={bbox-epsg-3857}&width=767&height=768&srs=EPSG:3857&transparent=true&styles=&format=image/png`;

    if (!map.getSource(layerId)) {
      map.addSource(layerId, {
        type: 'raster',
        tiles: [wmsUrl],
        tileSize: 256
      });

      map.addLayer({
        id: layerId,
        type: 'raster',
        source: layerId,
        paint: { 'raster-opacity': 1 },
        layout: { visibility: 'none' } // Initially hide all layers
      });
    }
  });
}

// Function to update layer visibility based on the index
function updateLayerVisibility(index) {
  temperatureLayers.forEach(layerId => {
    map.setLayoutProperty(layerId, 'visibility', 'none'); // Hide all layers
  });

  const selectedLayer = temperatureLayers[index];
  map.setLayoutProperty(selectedLayer, 'visibility', 'visible'); // Show selected layer
}

// Add GeoJSON data for boundaries
function addBoundaryLayers() {
  // Add a source and layer for the national boundary
  map.addSource('nat-boundary', {
    type: 'geojson',
    data: 'http://172.18.1.4:8080/geoserver/abdul_sattar/ows?service=WFS&version=1.0.0&request=GetFeature&typeName=abdul_sattar%3ANational_Boundary&outputFormat=application%2Fjson',
  });

  map.addLayer({
    id: 'nat-boundary-layer',
    type: 'line',
    source: 'nat-boundary',
    paint: {
      'line-color': '#FF0000', // Red color for national boundary
      'line-width': 2,
    },
  });

  // Add a source and layer for the district boundary
  map.addSource('dist-boundary', {
    type: 'geojson',
    data: 'http://172.18.1.4:8080/geoserver/abdul_sattar/ows?service=WFS&version=1.0.0&request=GetFeature&typeName=abdul_sattar%3ADistrict_Boundary&outputFormat=application%2Fjson',
  });

  map.addLayer({
    id: 'dist-boundary-layer',
    type: 'line',
    source: 'dist-boundary',
    paint: {
      'line-color': 'black', // Black color for district boundary
      'line-width': 1,
    },
  });
}

// Slider functionality for manual selection
document.getElementById('tempSlider').addEventListener('input', function () {
  tempMonthIndex = parseInt(this.value, 10);
  updateLayerVisibility(tempMonthIndex);
  updateMonthLabelHighlight();
});

// Play/Pause functionality for the slider
document.getElementById('pausePlayTempBtn').addEventListener('click', function () {
  if (isTempPlaying) {
    clearInterval(tempInterval); // Stop auto-playing
    tempInterval = null; // Clear the interval reference
    this.innerHTML = '<i class="fas fa-play"></i>'; // Change icon to play
  } else {
    tempInterval = setInterval(() => {
      tempMonthIndex = (tempMonthIndex + 1) % temperatureLayers.length; // Loop through layers
      updateLayerVisibility(tempMonthIndex);
      document.getElementById('tempSlider').value = tempMonthIndex; // Sync slider
      updateMonthLabelHighlight(); // Highlight current month
    }, 2000); // 2-second interval
    this.innerHTML = '<i class="fas fa-pause"></i>'; // Change icon to pause
  }
  isTempPlaying = !isTempPlaying; // Toggle state
});

// Initialize month labels
function initializeMonthLabels() {
  const months = ['Jan-25', 'Feb-25', 'Mar-25', 'Apr-25', 'May-25', 'Jun-25'];
  const labelContainer = document.getElementById('tempMonthLabels');
  labelContainer.innerHTML = ''; // Clear previous labels

  months.forEach((month, index) => {
    const label = document.createElement('span');
    label.textContent = month;
    label.style.marginRight = '20px';
    label.style.marginLeft = '5px';
    label.style.cursor = 'pointer';

    // Add click event to jump to the respective month
    label.addEventListener('click', () => {
      tempMonthIndex = index;
      updateLayerVisibility(index);
      document.getElementById('tempSlider').value = index;
      updateMonthLabelHighlight();
    });

    labelContainer.appendChild(label);
  });

  updateMonthLabelHighlight(); // Set the initial active label
}

// Highlight the current month label
function updateMonthLabelHighlight() {
  const labels = document.getElementById('tempMonthLabels').children;

  // Remove 'active' class from all labels
  Array.from(labels).forEach(label => label.classList.remove('active'));

  // Add 'active' class to the current label
  labels[tempMonthIndex].classList.add('active');
}

// Load temperature layers and initialize map
map.on('load', () => {
  cycleTemperatureLayers(); // Add the WMS layers
  addBoundaryLayers();      // Add the boundary layers
  initializeMonthLabels();  // Initialize month labels

  tempMonthIndex = 0; // Default to January
  updateLayerVisibility(tempMonthIndex); // Show January layer
  document.getElementById('tempSlider').value = tempMonthIndex; // Sync slider
  updateMonthLabelHighlight(); // Highlight January
});
