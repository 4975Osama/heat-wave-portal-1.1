// Mapbox access token
mapboxgl.accessToken = 'pk.eyJ1IjoiemVlc2hhbjEwIiwiYSI6ImNtMXN0YXVhbTBhYnIybHNhOHRheHRwOWoifQ.vgmSlaE3lAnZPy59Ni7SkQ';

// Add cache mechanism
const layerCache = new Map();

// Initialize the map
const map2 = new mapboxgl.Map({
  container: 'map2',
  style: 'mapbox://styles/mapbox/satellite-streets-v12',
  center: [70, 30],
  zoom: 4.5,
});


// adding the DEW Exposure API-----------------------------------------------------------------------------------------------------------------------
// -----------------------------------------------------DEW API INTEGRATION------------------------------------------------------------------
//----------------------------------------------------------popup function-------------------------------------------------------------------
// Add this function to create a popup for clicked features
// Add this function to create a popup for clicked features
const hazardNames = ['landslide', 'earthquake', 'smog', 'drought', 'riverine_flooding', 'cyclone', 'heatwave', 'forest_fire', 'glof'];
const createPopupForFeature = (map, layerId, hazardNames) => {
  map2.on('click', layerId, (e) => {
    const properties = e.features[0].properties;
    const assessment = properties.exposure_feature_assessment
      ? JSON.parse(properties.exposure_feature_assessment)
      : null;

    let totalExposedContent = '<div><h3>Total Exposed Population</h3>';
    let individualBasedContent = '<div><h3>Individual-Based Exposure</h3>';

    if (assessment) {
      for (const province in assessment) {
        let totalExposed = { male: 0, female: 0, adults: 0, elderly: 0, children: 0 };
        let totalInfrastructure = {
          settlements: 0,
          schools: 0,
          bridges: 0,
          healthFacilities: 0,
          communicationTowers: 0
        };
        let totalVulnerable = {};

        for (const hazard of hazardNames) {
          totalVulnerable[hazard] = {
            "Very High": { male: 0, female: 0, adults: 0, elderly: 0, children: 0 },
            "High": { male: 0, female: 0, adults: 0, elderly: 0, children: 0 },
            "Medium": { male: 0, female: 0, adults: 0, elderly: 0, children: 0 },
            "Low": { male: 0, female: 0, adults: 0, elderly: 0, children: 0 },
            "Very Low": { male: 0, female: 0, adults: 0, elderly: 0, children: 0 }
          };
        }

        for (const district in assessment[province]) {
          const districtData = assessment[province][district];
          const districtTotalExposed = districtData.population?.total_exposed_population || {};
          const districtInfrastructure = districtData || {};
          const districtVulnerable = districtData.population?.vulnerable_population || {};
          console.log(districtVulnerable)

          totalExposed.male += districtTotalExposed.male || 0;
          totalExposed.female += districtTotalExposed.female || 0;
          totalExposed.adults += districtTotalExposed.adults || 0;
          totalExposed.elderly += districtTotalExposed.elderly || 0;
          totalExposed.children += districtTotalExposed.children || 0;

          totalInfrastructure.settlements += districtInfrastructure.settlements || 0;
          totalInfrastructure.schools += districtInfrastructure.school || 0;
          totalInfrastructure.bridges += districtInfrastructure.bridges || 0;
          totalInfrastructure.healthFacilities += districtInfrastructure.healthfacility || 0;
          totalInfrastructure.communicationTowers += districtInfrastructure['communication towers'] || 0;

          for (const hazard of hazardNames) {
            if (districtVulnerable[hazard]) {
              for (const level in districtVulnerable[hazard]) {
                totalVulnerable[hazard][level].male += districtVulnerable[hazard][level]?.male || 0;
                totalVulnerable[hazard][level].female += districtVulnerable[hazard][level]?.female || 0;
                totalVulnerable[hazard][level].adults += districtVulnerable[hazard][level]?.adults || 0;
                totalVulnerable[hazard][level].elderly += districtVulnerable[hazard][level]?.elderly || 0;
                totalVulnerable[hazard][level].children += districtVulnerable[hazard][level]?.children || 0;
              }
            }
          }

          individualBasedContent += `
                        <h4>${district}, ${province}</h4>
                        <ul>
                            <li>Male: ${districtTotalExposed.male || 0}</li>
                            <li>Female: ${districtTotalExposed.female || 0}</li>
                            <li>Adults: ${districtTotalExposed.adults || 0}</li>
                            <li>Elderly: ${districtTotalExposed.elderly || 0}</li>
                            <li>Children: ${districtTotalExposed.children || 0}</li>
                        </ul>
                        <p><strong>Infrastructure:</strong></p>
                        <ul>
                            <li>Settlements: ${districtInfrastructure.settlements || 0}</li>
                            <li>Schools: ${districtInfrastructure.school || 0}</li>
                            <li>Bridges: ${districtInfrastructure.bridges || 0}</li>
                            <li>Health Facilities: ${districtInfrastructure.healthfacility || 0}</li>
                            <li>Communication Towers: ${districtInfrastructure['communication towers'] || 0}</li>
                        </ul>
                        <p><strong>Vulnerable Population:</strong></p>
                        <ul>
                            ${hazardNames.slice(0, 3).map(hazard => { // Limit the number of hazards to 3 or any other desired count
            let totalMale = 0, totalFemale = 0, totalAdults = 0, totalElderly = 0, totalChildren = 0;

            // Sum up the numbers for each hazard
            Object.keys(totalVulnerable[hazard]).forEach(level => {
              totalMale += totalVulnerable[hazard][level].male;
              totalFemale += totalVulnerable[hazard][level].female;
              totalAdults += totalVulnerable[hazard][level].adults;
              totalElderly += totalVulnerable[hazard][level].elderly;
              totalChildren += totalVulnerable[hazard][level].children;
            });

            return `
                                    <li><strong>${hazard.charAt(0).toUpperCase() + hazard.slice(1)}:</strong></li>
                                    <ul>
                                        <li><strong> Male:</strong> ${totalMale}</li>
                                        <li><strong> Female:</strong> ${totalFemale}</li>
                                        <li><strong> Adults:</strong> ${totalAdults}</li>
                                        <li><strong> Elderly:</strong> ${totalElderly}</li>
                                        <li><strong> Children:</strong> ${totalChildren}</li>
                                    </ul>`;
          }).join('')}
                        </ul>`;
        }

        totalExposedContent += `
                    <h4>${province}</h4>
                    <ul>
                        <li>Male: ${totalExposed.male}</li>
                        <li>Female: ${totalExposed.female}</li>
                        <li>Adults: ${totalExposed.adults}</li>
                        <li>Elderly: ${totalExposed.elderly}</li>
                        <li>Children: ${totalExposed.children}</li>
                    </ul>
                    <p><strong>Infrastructure:</strong></p>
                    <ul>
                        <li>Settlements: ${totalInfrastructure.settlements}</li>
                        <li>Schools: ${totalInfrastructure.schools}</li>
                        <li>Bridges: ${totalInfrastructure.bridges}</li>
                        <li>Health Facilities: ${totalInfrastructure.healthFacilities}</li>
                        <li>Communication Towers: ${totalInfrastructure.communicationTowers}</li>
                    </ul>
                    <p><strong>Vulnerable Population:</strong></p>
                    <ul>
                        ${hazardNames.map(hazard => {
          let totalMale = 0, totalFemale = 0, totalAdults = 0, totalElderly = 0, totalChildren = 0;

          // Loop through all districts in the province and sum up the vulnerable population for the hazard
          Object.keys(assessment[province]).forEach(district => {
            const districtData = assessment[province][district];
            const districtVulnerable = districtData.population?.vulnerable_population || {};

            if (districtVulnerable[hazard]) {
              Object.keys(districtVulnerable[hazard]).forEach(level => {
                totalMale += districtVulnerable[hazard][level]?.male || 0;
                totalFemale += districtVulnerable[hazard][level]?.female || 0;
                totalAdults += districtVulnerable[hazard][level]?.adults || 0;
                totalElderly += districtVulnerable[hazard][level]?.elderly || 0;
                totalChildren += districtVulnerable[hazard][level]?.children || 0;
              });
            }
          });

          return `
                                <li><strong>${hazard.charAt(0).toUpperCase() + hazard.slice(1)}:</strong></li>
                                <ul>
                                    <li><strong>Total Male:</strong> ${totalMale}</li>
                                    <li><strong>Total Female:</strong> ${totalFemale}</li>
                                    <li><strong>Total Adults:</strong> ${totalAdults}</li>
                                    <li><strong>Total Elderly:</strong> ${totalElderly}</li>
                                    <li><strong>Total Children:</strong> ${totalChildren}</li>
                                </ul>`;
        }).join('')}
                    </ul>`;

      }
    } else {
      totalExposedContent += '<p>No data available for this region.</p>';
      individualBasedContent += '<p>No data available for this region.</p>';
    }

    totalExposedContent += '</div>';
    individualBasedContent += '</div>';

    const popupContent = `
            <div class="popup-switcher">
                <button id="totalExposedBtn" class="switch-btn active">Total Exposed</button>
                <button id="individualBasedBtn" class="switch-btn">Individual-Based</button>
                <div id="totalExposedContent">${totalExposedContent}</div>
                <div id="individualBasedContent" style="display: none;">${individualBasedContent}</div>
            </div>`;

    const popup = new mapboxgl.Popup({ className: 'simple-popup' })
      .setLngLat(e.lngLat)
      .setHTML(popupContent)
      .addTo(map2);

    popup.getElement().querySelector('#totalExposedBtn').addEventListener('click', () => {
      document.getElementById('totalExposedContent').style.display = 'block';
      document.getElementById('individualBasedContent').style.display = 'none';
      document.getElementById('totalExposedBtn').classList.add('active');
      document.getElementById('individualBasedBtn').classList.remove('active');
    });

    popup.getElement().querySelector('#individualBasedBtn').addEventListener('click', () => {
      document.getElementById('totalExposedContent').style.display = 'none';
      document.getElementById('individualBasedContent').style.display = 'block';
      document.getElementById('totalExposedBtn').classList.remove('active');
      document.getElementById('individualBasedBtn').classList.add('active');
    });
  });

  map2.on('mouseenter', layerId, () => {
    map2.getCanvas().style.cursor = 'pointer';
  });
  map2.on('mouseleave', layerId, () => {
    map2.getCanvas().style.cursor = '';
  });
};


//--------------------------------------------------------------------------------popup function end-----------------------------------------------------------
const fetchExposures = async () => {
  console.log('Fetching exposures...');
  //const url = 'http://172.18.7.21/get-exposures/';
  const url = 'http://172.18.1.184:8000/get-exposures/';
  try {
    const response = await fetch(url);

    if (!response.ok) {
      throw new Error(`HTTP error! Status: ${response.status}`);
    }

    const exposures = await response.json();
    console.log('Exposures fetched:', exposures);

    const exposureSelector = document.getElementById('exposure-selector');
    exposureSelector.innerHTML = '';

    if (exposures.length === 0) {
      const noDataRow = document.createElement('tr');
      const noDataCell = document.createElement('td');
      noDataCell.colSpan = 3;
      noDataCell.textContent = 'No exposures available.';
      noDataRow.appendChild(noDataCell);
      exposureSelector.appendChild(noDataRow);
      return;
    }

    exposures.forEach(exposure => {
      if (!exposure.id) {
        console.error('Exposure object is missing an id:', exposure);
        return;
      }

      const row = document.createElement('tr');

      // Checkbox column
      const checkboxCell = document.createElement('td');
      const checkbox = document.createElement('input');
      checkbox.type = 'checkbox';
      checkbox.id = `exposure-${exposure.id}`;
      checkbox.value = exposure.id;
      checkboxCell.appendChild(checkbox);
      row.appendChild(checkboxCell);

      // ID column
      const idCell = document.createElement('td');
      idCell.textContent = exposure.id;
      row.appendChild(idCell);

      // Remarks column
      const remarksCell = document.createElement('td');
      remarksCell.textContent = exposure.remarks;
      row.appendChild(remarksCell);

      exposureSelector.appendChild(row);

      checkbox.addEventListener('change', (event) => {
        if (event.target.checked) {
          fetchExposureDetails(exposure.id);
        } else {
          removeExposureLayer(exposure.id);
        }
      });
    });
  } catch (error) {
    console.error('Error fetching exposures:', error);
    const exposureSelector = document.getElementById('exposure-selector');
    exposureSelector.innerHTML = '<tr><td colspan="3">Failed to load exposures.</td></tr>';
  }
};
fetchExposures();

const fetchExposureDetails = async (exposureId) => {
  const url = `http://172.18.1.184:8000/get-exposures/?exposure_id=${exposureId}`;
  console.log('Fetching details for exposure ID:', exposureId);

  try {
    const response = await fetch(url);

    if (!response.ok) {
      throw new Error(`HTTP error! Status: ${response.status}`);
    }

    const data = await response.json();

    if (!data.features || !Array.isArray(data.features)) {
      throw new Error('Invalid GeoJSON data format: missing or invalid "features".');
    }

    console.log('Exposure details fetched:', data);

    const features = data.features;
    const layerId = `dewpolygon-${exposureId}`;

    if (!map2.isStyleLoaded()) {
      console.error('Map style is not yet loaded.');
      return;
    }

    if (!map2.getSource(layerId)) {
      map2.addSource(layerId, {
        'type': 'geojson',
        'data': {
          'type': 'FeatureCollection',
          'features': features,
        }
      });
    }

    if (!map2.getLayer(layerId)) {
      map2.addLayer({
        'id': layerId,
        'type': 'fill',
        'source': layerId,
        'paint': {
          'fill-color': '#B90FF6',
          'fill-opacity': 0.6,
          'fill-outline-color': '#000',
        }
      });
    }

    map2.setLayoutProperty(layerId, 'visibility', 'visible');

    // Call the function to create a popup for the added features
    createPopupForFeature(map2, layerId, hazardNames);

  } catch (error) {
    console.error('Error fetching exposure details:', error);
  }
};

const removeExposureLayer = (exposureId) => {
  const layerId = `dewpolygon-${exposureId}`;
  console.log(`Removing exposure layer for ID: ${exposureId}`);

  if (map2.getLayer(layerId)) {
    map2.removeLayer(layerId);
  }
  if (map2.getSource(layerId)) {
    map2.removeSource(layerId);
  }
};

const toggleLayerVisibility = (exposureId, isChecked) => {
  const layerId = `dewpolygon-${exposureId}`;
  const visibility = isChecked ? 'visible' : 'none';
  if (map2.getLayer(layerId)) {
    map2.setLayoutProperty(layerId, 'visibility', visibility);
  }
};
//---------------------------------------------------------------SDEW API EXPOSURE END-----------------------------------------------------------------------------------------------------------------------

const months1 = ['January 25', 'February 25', 'March 25', 'April 25', 'May 25', 'June 25', 'July 25'];
const layers = [
  'jan_2025',
  'feb_2025',
  'mar_2025',
  'apr_2025',
  'may_2025',
  'june_2025',
  'july_2025'
];



map2.on('load', () => {
  layers.forEach(layerId => {
    map2.addSource(layerId, {
      type: 'raster',
      tiles: [
        `http://172.18.1.147:8080/geoserver/Heatwave/wms?SERVICE=WMS&REQUEST=GetMap&LAYERS=Heatwave:${layerId}&VERSION=1.3.0&FORMAT=image/png&TRANSPARENT=true&WIDTH=256&HEIGHT=256&CRS=EPSG:3857&BBOX={bbox-epsg-3857}`
      ],
      tileSize: 256
    });

    map2.addLayer({
      id: layerId,
      type: 'raster',
      source: layerId,
      layout: { visibility: 'none' },
      paint: { 'raster-opacity': 0.8 }
    });
  });
});

let isPlaying = false;
let currentIndex = 0;
let playInterval;

function updateLayer(index) {
  layers.forEach((layerId, i) => {
    const visibility = i === index ? 'visible' : 'none';
    map2.setLayoutProperty(layerId, 'visibility', visibility);
  });
  document.getElementById('slider-label-custom').textContent = months1[index];
}

document.getElementById('play-pause').addEventListener('click', () => {
  if (isPlaying) {
    clearInterval(playInterval);
    document.getElementById('play-pause').textContent = 'Play';
  } else {
    playInterval = setInterval(() => {
      currentIndex = (currentIndex + 1) % layers.length;
      updateLayer(currentIndex);
      document.getElementById('slider-custom').value = currentIndex;
    }, 1000);
    document.getElementById('play-pause').textContent = 'Pause';
  }
  isPlaying = !isPlaying;
});

document.getElementById('slider-custom').addEventListener('input', (event) => {
  currentIndex = parseInt(event.target.value, 10);
  updateLayer(currentIndex);
});



map2.on('load', () => {
  updateLayer(currentIndex);
});

const layer_Cache = new Map();

// Layer loader utility class
class LayerLoader {
  constructor(map) {
    this.map = map;
    this.loadedLayers = new Set();
    this.loadingLayers = new Set();
    this.blinkIntervals = new Map();
    this.districtLayerIds = [
      'Rajanpur', 'RYK', 'Jacobabad', 'Bahawalpur', 'Bhakkar', 
      'Larkana', 'Badin', 'Karachi', 'Umarkot', 'Tharparkar', 
      'Matiari', 'Sukkur', 'Shikarpur', 'Tando Allahyar', 
      'Dadu', 'Sangarh', 'DGK', 'Lahore', 'Sibbi', 'Kohlu', 
      'Kachhi', 'Lehri',
    ];
    
    // District coordinates for temperature display
    this.districtCoordinates = {
      'Rajanpur': [69.6, 28.9],
      'RYK': [70, 28],
      'Jacobabad': [68, 28.2817],
      'Bahawalpur': [71.3, 28.7],
      'Bhakkar': [71.0854, 31.6082],
      'Larkana': [68.2028, 27.5570],
      'Badin': [68.8467, 24.6459],
      'Karachi': [67.0011, 24.8607],
      'Umarkot': [69.7376, 25.3549],
      'Tharparkar': [70.2408, 24.8777],
      'Matiari': [68.4442, 25.5922],
      'Sukkur': [68.8228, 27.7244],
      'Shikarpur': [68.6380, 27.9570],
      'Tando Allahyar': [68.7215, 25.4570],
      'Dadu': [67.7795, 26.7341],
      'Sangarh': [ 68.9480, 26.0436],
      'DGK': [70.6455, 30.0489],
      'Lahore': [74.3587, 31.5204],
      'Sibbi': [67.8808, 29.5532],
      'Kohlu': [69.2490, 29.8976],
      'Kachhi': [67.6662, 29.2293],
      'Lehri': [67.63999744, 29.19083257],
    };
    
    this.temperatureMarkers = {};
  }

  async loadLayer(layerId, url, useCache = true) {
    if (this.loadedLayers.has(layerId)) {
      return;
    }

    if (this.loadingLayers.has(layerId)) {
      return;
    }

    if (useCache && layerCache.has(layerId)) {
      await this.addLayerToMap(layerId, layerCache.get(layerId));
      return;
    }

    this.loadingLayers.add(layerId);
    this.showLoadingIndicator(layerId);

    try {
      if (useCache) {
        layerCache.set(layerId, url);
      }

      await this.addLayerToMap(layerId, url);
    } catch (error) {
      console.error(`Error loading layer ${layerId}:`, error);
    } finally {
      this.loadingLayers.delete(layerId);
      this.hideLoadingIndicator(layerId);
    }
  }

  async addLayerToMap(layerId, url) {
    const isDistrictLayer = this.districtLayerIds.includes(layerId);

    // Add source
    this.map.addSource(layerId, {
      type: 'raster',
      tiles: [url],
      tileSize: 256
    });

    // Get symbol and district layers
    const symbolLayers = this.map.getStyle().layers
      .filter(layer => layer.type === 'symbol')
      .map(layer => layer.id);

    let beforeId;
    if (isDistrictLayer) {
      // District layers go just below symbol layers
      beforeId = symbolLayers[0];
    } else {
      // Temperature layers go below district layers
      const loadedDistrictLayers = this.districtLayerIds
        .filter(id => this.map.getLayer(id));
      beforeId = loadedDistrictLayers[0] || symbolLayers[0];
    }

    // Add layer
    this.map.addLayer({
      id: layerId,
      type: 'raster',
      source: layerId,
      paint: {
        'raster-opacity': 0.8,
        'raster-opacity-transition': {
          duration: 0
        }
      },
      layout: {
        visibility: 'none'
      }
    }, beforeId);

    // Add temperature marker for district layers
    if (isDistrictLayer) {
      this.addTemperatureMarker(layerId);
    }

    this.loadedLayers.add(layerId);

    if (isDistrictLayer) {
      this.startBlinking(layerId);
    }

    await this.ensureProperLayerOrder();
  }

  addTemperatureMarker(layerId) {
    if (!this.districtCoordinates[layerId]) return;
    
    // Remove existing marker if any
    if (this.temperatureMarkers[layerId]) {
      this.temperatureMarkers[layerId].remove();
    }
    
    // Create marker element
    const el = document.createElement('div');
    el.className = 'temperature-marker';
    el.textContent = impactViewer.imageConfig[layerId]?.Temperature || '';
    el.style.display = 'none'; // Start hidden
    
    // Create and store marker
    this.temperatureMarkers[layerId] = new mapboxgl.Marker({
      element: el,
      anchor: 'center'
    })
      .setLngLat(this.districtCoordinates[layerId])
      .addTo(this.map);
  }

  async ensureProperLayerOrder() {
    const style = this.map.getStyle();
    if (!style) return;

    // Get current layers
    const symbolLayers = style.layers
      .filter(layer => layer.type === 'symbol')
      .map(layer => layer.id);

    const loadedDistrictLayers = this.districtLayerIds
      .filter(id => this.map.getLayer(id));

    // Move districts above temperature layers but below symbols
    for (const districtId of loadedDistrictLayers) {
      if (symbolLayers[0]) {
        this.map.moveLayer(districtId, symbolLayers[0]);
      } else {
        this.map.moveLayer(districtId);
      }
    }

    // Move symbols to top
    for (const symbolId of symbolLayers) {
      this.map.moveLayer(symbolId);
    }
  }

  startBlinking(layerId) {
    if (this.blinkIntervals.has(layerId)) {
      clearInterval(this.blinkIntervals.get(layerId));
    }

    const interval = setInterval(() => {
      if (this.map.getLayoutProperty(layerId, 'visibility') === 'visible') {
        const currentOpacity = this.map.getPaintProperty(layerId, 'raster-opacity');
        const newOpacity = currentOpacity === 0 ? 1 : 0;
        this.map.setPaintProperty(layerId, 'raster-opacity', newOpacity);
      }
    }, 1000);

    this.blinkIntervals.set(layerId, interval);
  }

  stopBlinking(layerId) {
    if (this.blinkIntervals.has(layerId)) {
      clearInterval(this.blinkIntervals.get(layerId));
      this.blinkIntervals.delete(layerId);
      this.map.setPaintProperty(layerId, 'raster-opacity', 1);
    }
  }

  setLayerVisibility(layerId, visible) {
    if (this.loadedLayers.has(layerId)) {
      this.map.setLayoutProperty(layerId, 'visibility', visible ? 'visible' : 'none');
      
      // Show/hide temperature marker
      if (this.temperatureMarkers[layerId]) {
        this.temperatureMarkers[layerId].getElement().style.display = visible ? 'block' : 'none';
      }

      if (this.districtLayerIds.includes(layerId)) {
        if (visible) {
          this.startBlinking(layerId);
        } else {
          this.stopBlinking(layerId);
        }
      }

      this.ensureProperLayerOrder();
    }
  }

  showLoadingIndicator(layerId) {
    const existing = document.getElementById(`loading-${layerId}`);
    if (!existing) {
      const loadingDiv = document.createElement('div');
      loadingDiv.id = `loading-${layerId}`;
      loadingDiv.className = 'layer-loading';
      loadingDiv.textContent = `Loading ${layerId}...`;
      document.body.appendChild(loadingDiv);
    }
  }

  hideLoadingIndicator(layerId) {
    const loadingDiv = document.getElementById(`loading-${layerId}`);
    if (loadingDiv) {
      loadingDiv.remove();
    }
  }
}

// Impact viewer class
class ImpactViewer {
  constructor() {
    this.selectedDistrict = null;
    this.selectedImpact = null;
    this.imageConfig = {
      Rajanpur: {
        Population: 'Data/RAJANPUR.png',
        Livestock: 'Data/livestock rajanpur.png',
        Agriculture: 'Data/rajanpur agri.png',
        Temperature: '42°C'
      },
      RYK: {
        Population: 'Data/R_Y_K.png',
        Livestock: 'Data/livestock RYK.png',
        Agriculture: 'Data/RYK agri.png',
        Temperature: '43°C'
      },
      Jacobabad: {
        Population: 'Data/jacababad.png',
        Livestock: 'Data/livestock jacobabad.png',
        Agriculture: 'Data/jacababad agri.png',
        Temperature: '45°C'
      },
      Bahawalpur: {
        Population: 'Data/bahawalpur.png',
        Livestock: 'Data/bahwalpur livestock.png',
        Agriculture: 'Data/bahawalpur agri.png',
        Temperature: '45°C'
      },
      Bhakkar: {
        Population: 'Data/bhakkar.png',
        Livestock: 'Data/bhakkar livestock.png',
        Agriculture: 'Data/Agri_Bhakkar.png',
        Temperature: '41°C'
      },
      Larkana: {
        Population: 'Data/LARKANA.png',
        Livestock: 'Data/larkana livestock.png',
        Agriculture: 'Data/Agri_Larkana.png',
        Temperature: '43°C'
      },
      Badin: {
        Population: 'Data/Badin.png',
        Livestock: 'Data/badin livestock.png',
        Agriculture: 'Data/Agri_Badin.png',
        Temperature: '35°C'
      },
      Karachi: {
        Population: 'Data/karachi.png',
        Livestock: 'Data/karachi livestock.png',
        Agriculture: 'Data/Agri_Karachi.png',
        Temperature: '35°C'
      },
      Umarkot: {
        Population: 'Data/umarkot.png',
        Livestock: 'Data/livestock_umarkot.png',
        Agriculture: 'Data/umarkot a.png',
        Temperature: '40°C'
      },
      Tharparkar: {
        Population: 'Data/tharparkar.png',
        Livestock: 'Data/livestock_tharparkar.png',
        Agriculture: 'Data/tharparkar a.png',
        Temperature: '42°C'
      },
      Matiari: {
        Population: 'Data/matiari.png',
        Livestock: 'Data/matiari a.png',
        Agriculture: 'Data/m',
        Temperature: '39°C'
      },
      Sukkur: {
        Population: 'Data/sukkur.png',
        Livestock: 'Data/livestock_sukkur.png',
        Agriculture: 'Data/sukkur a.png',
        Temperature: '44°C'
      },
      Shikarpur: {
        Population: 'Data/shikarpur.png',
        Livestock: 'Data/livestock_shikarpur.png',
        Agriculture: 'Data/shikar pur a.png',
        Temperature: '43°C'
      },
      'Tando Allahyar': {
        Population: 'Data/tando_allahyar.png',
        Livestock: 'Data/livestock_tando_allahyar.png',
        Agriculture: 'Data/tando Allahyar a.png',
        Temperature: '41°C'
      },
      Dadu: {
        Population: 'Data/dadu.png',
        Livestock: 'Data/livestock_dadu.png',
        Agriculture: 'Data/dadu a.png',
        Temperature: '41°C'
      },
      Sangarh: {
        Population: 'Data/sanghar.png',
        Livestock: 'Data/livestock_sanghar.png',
        Agriculture: 'Data/sanghar a.png',
        Temperature: '39°C'
      },
      DGK: {
        Population: 'Data/dgk.png',
        Livestock: 'Data/livestock_dgk.png',
        Agriculture: 'Data/D.G.khan a.png',
        Temperature: '38°C'
      },
      Lahore: {
        Population: 'Data/lahore.png',
        Livestock: 'Data/livestock_lahore.png',
        Agriculture: 'Data/lahore a.png',
        Temperature: '40°C'
      },
      Sibbi: {
        Population: 'Data/sibbi.png',
        Livestock: 'Data/livestock_sibbi.png',
        Agriculture: 'Data/sibi a.png',
        Temperature: '46°C'
      },
      Kohlu: {
        Population: 'Data/kohlu.png',
        Livestock: 'Data/livestock_kohlu.png',
        Agriculture: 'Data/kohlu a.png',
        Temperature: '41°C'
      },
      Kachhi: {
        Population: 'Data/kachhi.png',
        Livestock: 'Data/livestock_kachhi.png',
        Agriculture: 'Data/kachhi a.png',
        Temperature: '44°C'
      },
      Lehri: {    
        Population: 'Data/lehri.png',
        Livestock: 'Data/livestock_lehri.png',
        Agriculture: 'Data/agri_lehri.png',
        Temperature: '39°C'
      },
    };
  }

  init() {
    document.querySelectorAll('[id^="Rajanpur"], [id^="RYK"], [id^="Jacobabad"], [id^="Bahawalpur"], [id^="Bhakkar"], [id^="Larkana"], [id^="Badin"], [id^="Karachi"], [id^="Umarkot"], [id^="Tharparkar"], [id^="Matiari"], [id^="Sukkur"], [id^="Shikarpur"], [id^="Tando Allahyar"], [id^="Dadu"], [id^="Sangarh"], [id^="DGK"], [id^="Lahore"], [id^="Sibbi"], [id^="Kohlu"], [id^="Kachhi"], [id^="Lehri"]')

      .forEach(checkbox => checkbox.addEventListener('change', e => this.handleDistrictSelection(e)));

    document.querySelectorAll('#layer1, #layer2, #layer3')
      .forEach(checkbox => checkbox.addEventListener('change', e => this.handleImpactSelection(e)));
  }

  handleDistrictSelection(event) {
    const checkbox = event.target;
    if (checkbox.checked) {
      if (this.selectedDistrict && this.selectedDistrict !== checkbox.id) {
        const prevCheckbox = document.getElementById(this.selectedDistrict);
        if (prevCheckbox) {
          prevCheckbox.checked = false;
          layerLoader.setLayerVisibility(this.selectedDistrict, false);
        }
      }
      this.selectedDistrict = checkbox.id;
      layerLoader.setLayerVisibility(checkbox.id, true);
    } else {
      this.selectedDistrict = null;
      layerLoader.setLayerVisibility(checkbox.id, false);
      this.clearImpactSelection();
    }
  }

  handleImpactSelection(event) {
    const checkbox = event.target;

    if (!this.selectedDistrict) {
      event.preventDefault();
      checkbox.checked = false;
      alert('Please select a district first');
      return;
    }

    document.querySelectorAll('#layer1, #layer2, #layer3')
      .forEach(cb => {
        if (cb.id !== checkbox.id) cb.checked = false;
      });

    if (checkbox.checked) {
      this.selectedImpact = checkbox.id === 'layer1' ? 'Population' :
        checkbox.id === 'layer2' ? 'Livestock' : 'Agriculture';
      this.showImpactImage();
    } else {
      this.selectedImpact = null;
      this.hideViewer();
    }
  }

  preventZoom(e) {
    if (e.currentTarget.classList.contains('impact-viewer-wrapper')) {
      e.stopPropagation();
    }
  }

  showViewer() {
    const wrapper = document.querySelector('.impact-viewer-wrapper');
    if (wrapper) {
      wrapper.classList.add('visible');
      wrapper.addEventListener('wheel', this.preventZoom, { passive: false });
      wrapper.addEventListener('touchstart', this.preventZoom, { passive: false });
      wrapper.addEventListener('touchmove', this.preventZoom, { passive: false });
    }
  }

  hideViewer() {
    const wrapper = document.querySelector('.impact-viewer-wrapper');
    if (wrapper) {
      wrapper.classList.remove('visible');
      wrapper.removeEventListener('wheel', this.preventZoom);
      wrapper.removeEventListener('touchstart', this.preventZoom);
      wrapper.removeEventListener('touchmove', this.preventZoom);
    }
  }

  showImpactImage() {
    if (!this.selectedDistrict || !this.selectedImpact) return;

    const container = document.getElementById('impact-viewer-container');
    if (!container) return;

    this.showViewer();
    const imagePath = this.imageConfig[this.selectedDistrict][this.selectedImpact];

    container.innerHTML = `
      <div class="loading-overlay">
        <div class="loading-spinner"></div>
      </div>
    `;

    const img = new Image();
    img.onload = () => {
      container.innerHTML = `
        <div class="impact-image-container">
          <h3>${this.selectedDistrict} - ${this.selectedImpact}</h3>
          <img
            src="${imagePath}"
            alt="${this.selectedDistrict} ${this.selectedImpact} impact"
            title="${this.selectedDistrict} ${this.selectedImpact} impact"
          />
          <div class="close-button">×</div>
        </div>
      `;

      const closeButton = container.querySelector('.close-button');
      if (closeButton) {
        closeButton.addEventListener('click', () => {
          this.clearImpactSelection();
          this.hideViewer();
        });
      }
    };
    img.onerror = () => {
      container.innerHTML = `
        <div class="impact-image-container">
          <h3>Error</h3>
          <p>Failed to load image</p>
          <div class="close-button">×</div>
        </div>
      `;
    };
    img.src = imagePath;
  }

  clearImpactSelection() {
    document.querySelectorAll('#layer1, #layer2, #layer3')
      .forEach(checkbox => checkbox.checked = false);
    this.selectedImpact = null;
    this.hideViewer();
  }
}

// Initialize everything when map loads
let layerLoader;
let impactViewer;

map2.on('load', async () => {
  // Initialize layer loader
  layerLoader = new LayerLoader(map2);

  const districtLayers = {
    'Rajanpur': 'http://172.18.1.147:8080/geoserver/osama_khan/wms?SERVICE=WMS&REQUEST=GetMap&LAYERS=osama_khan:RAJANPUR&VERSION=1.3.0&FORMAT=image/png&TRANSPARENT=true&WIDTH=256&HEIGHT=256&CRS=EPSG:3857&BBOX={bbox-epsg-3857}',
    'RYK': 'http://172.18.1.147:8080/geoserver/osama_khan/wms?SERVICE=WMS&REQUEST=GetMap&LAYERS=osama_khan:R_Y_KHAN&VERSION=1.3.0&FORMAT=image/png&TRANSPARENT=true&WIDTH=256&HEIGHT=256&CRS=EPSG:3857&BBOX={bbox-epsg-3857}',
    'Jacobabad': 'http://172.18.1.147:8080/geoserver/osama_khan/wms?SERVICE=WMS&REQUEST=GetMap&LAYERS=osama_khan:JACOBABAD&VERSION=1.3.0&FORMAT=image/png&TRANSPARENT=true&WIDTH=256&HEIGHT=256&CRS=EPSG:3857&BBOX={bbox-epsg-3857}',
    'Bahawalpur': 'http://172.18.1.147:8080/geoserver/Heatwave/wms?SERVICE=WMS&REQUEST=GetMap&LAYERS=Heatwave:BAHAWALPUR&VERSION=1.3.0&FORMAT=image/png&TRANSPARENT=true&WIDTH=256&HEIGHT=256&CRS=EPSG:3857&BBOX={bbox-epsg-3857}',
    'Bhakkar': 'http://172.18.1.147:8080/geoserver/Heatwave/wms?SERVICE=WMS&REQUEST=GetMap&LAYERS=Heatwave:BHAKKAR&VERSION=1.3.0&FORMAT=image/png&TRANSPARENT=true&WIDTH=256&HEIGHT=256&CRS=EPSG:3857&BBOX={bbox-epsg-3857}',
    'Larkana': 'http://172.18.1.147:8080/geoserver/Heatwave/wms?SERVICE=WMS&REQUEST=GetMap&LAYERS=Heatwave:LARKANA&VERSION=1.3.0&FORMAT=image/png&TRANSPARENT=true&WIDTH=256&HEIGHT=256&CRS=EPSG:3857&BBOX={bbox-epsg-3857}',
    'Badin': 'http://172.18.1.147:8080/geoserver/Heatwave/wms?SERVICE=WMS&REQUEST=GetMap&LAYERS=Heatwave:BADIN&VERSION=1.3.0&FORMAT=image/png&TRANSPARENT=true&WIDTH=256&HEIGHT=256&CRS=EPSG:3857&BBOX={bbox-epsg-3857}',
    'Karachi': 'http://172.18.1.147:8080/geoserver/Heatwave/wms?SERVICE=WMS&REQUEST=GetMap&LAYERS=Heatwave:South_Karachi&VERSION=1.3.0&FORMAT=image/png&TRANSPARENT=true&WIDTH=256&HEIGHT=256&CRS=EPSG:3857&BBOX={bbox-epsg-3857}',
    'Umarkot': 'http://172.18.1.147:8080/geoserver/Heatwave/wms?SERVICE=WMS&REQUEST=GetMap&LAYERS=Heatwave:Umer_kot&VERSION=1.3.0&FORMAT=image/png&TRANSPARENT=true&WIDTH=256&HEIGHT=256&CRS=EPSG:3857&BBOX={bbox-epsg-3857}',
    'Tharparkar': 'http://172.18.1.147:8080/geoserver/Heatwave/wms?SERVICE=WMS&REQUEST=GetMap&LAYERS=Heatwave:Tharparkar&VERSION=1.3.0&FORMAT=image/png&TRANSPARENT=true&WIDTH=256&HEIGHT=256&CRS=EPSG:3857&BBOX={bbox-epsg-3857}',
    'Matiari': 'http://172.18.1.147:8080/geoserver/Heatwave/wms?SERVICE=WMS&REQUEST=GetMap&LAYERS=Heatwave:Matiari&VERSION=1.3.0&FORMAT=image/png&TRANSPARENT=true&WIDTH=256&HEIGHT=256&CRS=EPSG:3857&BBOX={bbox-epsg-3857}',
    'Sukkur': 'http://172.18.1.147:8080/geoserver/Heatwave/wms?SERVICE=WMS&REQUEST=GetMap&LAYERS=Heatwave:SUKKUR&VERSION=1.3.0&FORMAT=image/png&TRANSPARENT=true&WIDTH=256&HEIGHT=256&CRS=EPSG:3857&BBOX={bbox-epsg-3857}',
    'Shikarpur': 'http://172.18.1.147:8080/geoserver/Heatwave/wms?SERVICE=WMS&REQUEST=GetMap&LAYERS=Heatwave:Shikarpur&VERSION=1.3.0&FORMAT=image/png&TRANSPARENT=true&WIDTH=256&HEIGHT=256&CRS=EPSG:3857&BBOX={bbox-epsg-3857}',
    'Tando Allahyar': 'http://172.18.1.147:8080/geoserver/Heatwave/wms?SERVICE=WMS&REQUEST=GetMap&LAYERS=Heatwave:Tando_Allah_yar&VERSION=1.3.0&FORMAT=image/png&TRANSPARENT=true&WIDTH=256&HEIGHT=256&CRS=EPSG:3857&BBOX={bbox-epsg-3857}',
    'Dadu': 'http://172.18.1.147:8080/geoserver/Heatwave/wms?SERVICE=WMS&REQUEST=GetMap&LAYERS=Heatwave:Dadu&VERSION=1.3.0&FORMAT=image/png&TRANSPARENT=true&WIDTH=256&HEIGHT=256&CRS=EPSG:3857&BBOX={bbox-epsg-3857}',
    'Sangarh': 'http://172.18.1.147:8080/geoserver/Heatwave/wms?SERVICE=WMS&REQUEST=GetMap&LAYERS=Heatwave:Sanghar&VERSION=1.3.0&FORMAT=image/png&TRANSPARENT=true&WIDTH=256&HEIGHT=256&CRS=EPSG:3857&BBOX={bbox-epsg-3857}',
    'DGK': 'http://172.18.1.147:8080/geoserver/Heatwave/wms?SERVICE=WMS&REQUEST=GetMap&LAYERS=Heatwave:Dera_Ghazi_Khan&VERSION=1.3.0&FORMAT=image/png&TRANSPARENT=true&WIDTH=256&HEIGHT=256&CRS=EPSG:3857&BBOX={bbox-epsg-3857}',
    'Lahore': 'http://172.18.1.147:8080/geoserver/Heatwave/wms?SERVICE=WMS&REQUEST=GetMap&LAYERS=Heatwave:Lahore&VERSION=1.3.0&FORMAT=image/png&TRANSPARENT=true&WIDTH=256&HEIGHT=256&CRS=EPSG:3857&BBOX={bbox-epsg-3857}',
    'Sibbi': 'http://172.18.1.147:8080/geoserver/Heatwave/wms?SERVICE=WMS&REQUEST=GetMap&LAYERS=Heatwave:sibi&VERSION=1.3.0&FORMAT=image/png&TRANSPARENT=true&WIDTH=256&HEIGHT=256&CRS=EPSG:3857&BBOX={bbox-epsg-3857}',
    'Kohlu': 'http://172.18.1.147:8080/geoserver/Heatwave/wms?SERVICE=WMS&REQUEST=GetMap&LAYERS=Heatwave:Kohlu&VERSION=1.3.0&FORMAT=image/png&TRANSPARENT=true&WIDTH=256&HEIGHT=256&CRS=EPSG:3857&BBOX={bbox-epsg-3857}',
    'Kachhi': 'http://172.18.1.147:8080/geoserver/Heatwave/wms?SERVICE=WMS&REQUEST=GetMap&LAYERS=Heatwave:Kachhi&VERSION=1.3.0&FORMAT=image/png&TRANSPARENT=true&WIDTH=256&HEIGHT=256&CRS=EPSG:3857&BBOX={bbox-epsg-3857}',
    'Lehri': 'http://172.18.1.147:8080/geoserver/Heatwave/wms?SERVICE=WMS&REQUEST=GetMap&LAYERS=Heatwave:Lehri&VERSION=1.3.0&FORMAT=image/png&TRANSPARENT=true&WIDTH=256&HEIGHT=256&CRS=EPSG:3857&BBOX={bbox-epsg-3857}'
  };

  // Initialize impact viewer
  impactViewer = new ImpactViewer();
  impactViewer.init();

  // Event listeners for layer checkboxes
  document.querySelectorAll('.layer-checkbox').forEach(checkbox => {
    checkbox.addEventListener('change', async (event) => {
      const layerId = event.target.id;

      // Handle both heat index and district layers
      const layerUrl = districtLayers[layerId];
      if (layerUrl) {
        if (event.target.checked) {
          await layerLoader.loadLayer(layerId, layerUrl);
          layerLoader.setLayerVisibility(layerId, true);
        } else {
          layerLoader.setLayerVisibility(layerId, false);
        }
      }
    });
  });

  // Monitor style changes to maintain layer order
  map2.on('styledata', () => {
    layerLoader.ensureProperLayerOrder();
  });

  // Also maintain layer order when the map moves
  map2.on('moveend', () => {
    layerLoader.ensureProperLayerOrder();
  });
});


// Cleanup on page unload
window.addEventListener('unload', () => {
  if (layerLoader) {
    for (const [layerId, interval] of layerLoader.blinkIntervals.entries()) {
      clearInterval(interval);
    }
  }
});


// ______________________________________________________________ FLY TO function _________________________________________________________________________________
// Function to zoom to Bahawalpur
function zoomToBahawalpur() {
  const BahawalpurCoordinates = [71.3, 28.7];

  map2.flyTo({
    center: BahawalpurCoordinates,
    zoom: 7,
    essential: true
  });
}

// Function to zoom to Rajanpur
// function zoomToRajanpur() {
//   const rajanpurCoordinates = [69.6, 28.9];

//   map2.flyTo({
//     center: rajanpurCoordinates,
//     zoom: 7,
//     essential: true
//   });
// }

// Function to zoom to Rahim Yar Khan (RYK)
function zoomToRYK() {
  const rykCoordinates = [70, 28];

  map2.flyTo({
    center: rykCoordinates,
    zoom: 7,
    essential: true
  });
}

// Function to zoom to Jacobabad
function zoomToJacobabad() {
  const jacobabadCoordinates = [68, 28.2817];

  map2.flyTo({
    center: jacobabadCoordinates,
    zoom: 7,
    essential: true
  });
}
// Function to zoom to Bhakkar
function zoomToBhakkar() {
  const BhakkarCoordinates = [71.0854, 31.6082];

  map2.flyTo({
    center: BhakkarCoordinates,
    zoom: 7,
    essential: true
  });
}
// Function to zoom to Larkana
function zoomToLarkana() {
  const LarkanaCoordinates = [68.2028, 27.5570];

  map2.flyTo({
    center: LarkanaCoordinates,
    zoom: 7,
    essential: true
  });
}
// Function to zoom to Badin
function zoomToBadin() {
  const BadinCoordinates = [68.8467, 24.6459];

  map2.flyTo({
    center: BadinCoordinates,
    zoom: 7,
    essential: true
  });
}
// Function to zoom to Karachi
function zoomToKarachi() {
  const KarachiCoordinates = [67.0011, 24.8607];

  map2.flyTo({
    center: KarachiCoordinates,
    zoom: 7,
    essential: true
  });
}
function zoomToUmarkot() {
  const coordinates = [69.7376, 25.3549];
  map2.flyTo({ center: coordinates, zoom: 7, essential: true });
}

function zoomToTharparkar() {
  const coordinates = [70.2408, 24.8777];
  map2.flyTo({ center: coordinates, zoom: 7, essential: true });
}

function zoomToMatiari() {
  const coordinates = [68.4442, 25.5922];
  map2.flyTo({ center: coordinates, zoom: 7, essential: true });
}

function zoomToSukkur() {
  const coordinates = [68.8228, 27.7244];
  map2.flyTo({ center: coordinates, zoom: 7, essential: true });
}

function zoomToShikarpur() {
  const coordinates = [68.6380, 27.9570];
  map2.flyTo({ center: coordinates, zoom: 7, essential: true });
}

function zoomToTandoAllahyar() {
  const coordinates = [68.7215, 25.4570];
  map2.flyTo({ center: coordinates, zoom: 7, essential: true });
}

function zoomToDadu() {
  const coordinates = [67.7795, 26.7341];
  map2.flyTo({ center: coordinates, zoom: 7, essential: true });
}

function zoomToSangarh() {
  const coordinates = [68.9480, 26.0436];
  map2.flyTo({ center: coordinates, zoom: 7, essential: true });
}

function zoomToDGK() {
  const coordinates = [70.6455, 30.0489];
  map2.flyTo({ center: coordinates, zoom: 7, essential: true });
}

function zoomToLahore() {
  const coordinates = [74.3587, 31.5204];
  map2.flyTo({ center: coordinates, zoom: 7, essential: true });
}

function zoomToSibbi() {
  const coordinates = [67.8808, 29.5532];
  map2.flyTo({ center: coordinates, zoom: 7, essential: true });
}

function zoomToKohlu() {
  const coordinates = [69.2490, 29.8976];
  map2.flyTo({ center: coordinates, zoom: 7, essential: true });
}

function zoomToKachhi() {
  const coordinates = [67.6662, 29.2293];
  map2.flyTo({ center: coordinates, zoom: 7, essential: true });
}

function zoomToLehri() {
  const coordinates = [67.63999744, 29.19083257];
  map2.flyTo({ center: coordinates, zoom: 7, essential: true });
}

// Add event listeners to checkboxes
document.getElementById('Bahawalpur').addEventListener('change', (event) => {
  if (event.target.checked) {
    zoomToBahawalpur();
  }
});

// document.getElementById('Rajanpur').addEventListener('change', (event) => {
//   if (event.target.checked) {
//     zoomToRajanpur();
//   }
// });

document.getElementById('RYK').addEventListener('change', (event) => {
  if (event.target.checked) {
    zoomToRYK();
  }
});

document.getElementById('Jacobabad').addEventListener('change', (event) => {
  if (event.target.checked) {
    zoomToJacobabad();
  }
});

document.getElementById('Bhakkar').addEventListener('change', (event) => {
  if (event.target.checked) {
    zoomToBhakkar();
  }
});
document.getElementById('Larkana').addEventListener('change', (event) => {
  if (event.target.checked) {
    zoomToLarkana();
  }
});
document.getElementById('Badin').addEventListener('change', (event) => {
  if (event.target.checked) {
    zoomToBadin();
  }
});
document.getElementById('Karachi').addEventListener('change', (event) => {
  if (event.target.checked) {
    zoomToKarachi();
  }
});

// Add event listeners for the new districts
document.getElementById('Umarkot').addEventListener('change', (event) => {
  if (event.target.checked) zoomToUmarkot();
});

document.getElementById('Tharparkar').addEventListener('change', (event) => {
  if (event.target.checked) zoomToTharparkar();
});

document.getElementById('Matiari').addEventListener('change', (event) => {
  if (event.target.checked) zoomToMatiari();
});

document.getElementById('Sukkur').addEventListener('change', (event) => {
  if (event.target.checked) zoomToSukkur();
});

document.getElementById('Shikarpur').addEventListener('change', (event) => {
  if (event.target.checked) zoomToShikarpur();
});

document.getElementById('Tando Allahyar').addEventListener('change', (event) => {
  if (event.target.checked) zoomToTandoAllahyar();
});

document.getElementById('Dadu').addEventListener('change', (event) => {
  if (event.target.checked) zoomToDadu();
});

document.getElementById('Sangarh').addEventListener('change', (event) => {
  if (event.target.checked) zoomToSangarh();
});

document.getElementById('DGK').addEventListener('change', (event) => {
  if (event.target.checked) zoomToDGK();
});

document.getElementById('Lahore').addEventListener('change', (event) => {
  if (event.target.checked) zoomToLahore();
});

document.getElementById('Sibbi').addEventListener('change', (event) => {
  if (event.target.checked) zoomToSibbi();
});

document.getElementById('Kohlu').addEventListener('change', (event) => {
  if (event.target.checked) zoomToKohlu();
});

document.getElementById('Kachhi').addEventListener('change', (event) => {
  if (event.target.checked) zoomToKachhi();
});

document.getElementById('Lehri').addEventListener('change', (event) => {
  if (event.target.checked) zoomToLehri();
});


// all district layers 

document.getElementById("all_Dist").addEventListener("click", function () {
  const layerId = "Combined_Districts";
  const wmsUrl = "http://172.18.1.147:8080/geoserver/Heatwave/wms?";

  if (map2.getLayer(layerId)) {
    // Remove the layer if it already exists
    clearInterval(window.blinkInterval);
    map2.removeLayer(layerId);
    map2.removeSource(layerId);
  } else {
    // Add the WMS layer
    map2.addSource(layerId, {
      type: "raster",
      tiles: [
        `${wmsUrl}SERVICE=WMS&REQUEST=GetMap&LAYERS=Heatwave:Combined_Districts&VERSION=1.3.0&FORMAT=image/png&TRANSPARENT=true&WIDTH=256&HEIGHT=256&CRS=EPSG:3857&BBOX={bbox-epsg-3857}`
      ],
      tileSize: 256
    });

    map2.addLayer({
      id: layerId,
      type: "raster",
      source: layerId,
      paint: { "raster-opacity": 1 }
    });

    // Start blinking effect
    let visible = true;
    window.blinkInterval = setInterval(() => {
      visible = !visible;
      map2.setPaintProperty(layerId, "raster-opacity", visible ? 1 : 0);
    }, 500);
  }
});
