mapboxgl.accessToken = 'pk.eyJ1IjoiemVlc2hhbjEwIiwiYSI6ImNtMXN0YXVhbTBhYnIybHNhOHRheHRwOWoifQ.vgmSlaE3lAnZPy59Ni7SkQ';

const map1 = new mapboxgl.Map({
    container: 'map1',
    style: 'mapbox://styles/mapbox/satellite-streets-v12',
    center: [70, 30],
    zoom: 4.5
});

const geoserverURL = "http://172.18.1.155:8080/geoserver/Heatwave/wms";
const months3 = ["apr", "may", "june"];
const years = [2026, 2027, 2028, 2029, 2030];

let existingHeatLayers = [];
let currentYearIndex = 0;
let currentMonthIndex = 0;
let autoPlayInterval = null;
let isMap1Playing = false;

function addHeatLayer(month, year) {
    const layerId = `heat_index_${month}_${year}`;

    if (map1.getSource(layerId)) return;

    try {
        map1.addSource(layerId, {
            type: 'raster',
            tiles: [
                `${geoserverURL}?service=WMS&version=1.1.1&request=GetMap&layers=Heatwave:${layerId}&styles=&bbox={bbox-epsg-3857}&width=256&height=256&srs=EPSG:3857&format=image/png&transparent=true`
            ],
            tileSize: 256
        });

        map1.addLayer({
            id: layerId,
            type: 'raster',
            source: layerId,
            layout: { visibility: 'none' },
            paint: { 'raster-opacity': 0.8 }
        });

        existingHeatLayers.push(layerId);
    } catch (error) {
        console.error(`Error adding layer ${layerId}:`, error);
    }
}

function updateYearSelection() {
    document.querySelectorAll('.year-btn').forEach((btn, index) => {
        btn.classList.toggle('active', index === currentYearIndex);
    });
}

function showCurrentLayer() {
    existingHeatLayers.forEach(layerId => {
        if (map1.getLayer(layerId)) {
            map1.setLayoutProperty(layerId, 'visibility', 'none');
        }
    });

    const month = months3[currentMonthIndex];
    const year = years[currentYearIndex];
    const layerId = `heat_index_${month}_${year}`;

    if (map1.getLayer(layerId)) {
        map1.setLayoutProperty(layerId, 'visibility', 'visible');
        document.getElementById('map1-current-display').textContent = `${month} ${year}`;
    }
}

function showPreviousMonth() {
    currentMonthIndex = (currentMonthIndex - 1 + months3.length) % months3.length;
    showCurrentLayer();
}

function showNextMonth() {
    currentMonthIndex = (currentMonthIndex + 1) % months3.length;
    showCurrentLayer();
}

function toggleMap1Play() {
    const playPauseBtn = document.getElementById('map1-play-pause');

    if (isMap1Playing) {
        clearInterval(autoPlayInterval);
        playPauseBtn.textContent = 'Play';
        isMap1Playing = false;
    } else {
        playPauseBtn.textContent = 'Pause';
        isMap1Playing = true;
        autoPlayInterval = setInterval(() => {
            showNextMonth();
            if (currentMonthIndex === 0) {
                currentYearIndex = (currentYearIndex + 1) % years.length;
                updateYearSelection();
            }
        }, 2000); 
    }
}

function initializeProjectionLayers() {
    existingHeatLayers.forEach(layerId => {
        try {
            if (map1.getLayer(layerId)) map1.removeLayer(layerId);
            if (map1.getSource(layerId)) map1.removeSource(layerId);
        } catch (error) {
            console.error(`Error removing ${layerId}:`, error);
        }
    });
    existingHeatLayers = [];

    months3.forEach(month => {
        years.forEach(year => {
            addHeatLayer(month, year);
        });
    });

    document.getElementById('map1-prev-month').addEventListener('click', showPreviousMonth);
    document.getElementById('map1-next-month').addEventListener('click', showNextMonth);
    document.getElementById('map1-play-pause').addEventListener('click', toggleMap1Play);

    document.querySelectorAll('.year-btn').forEach(btn => {
        btn.addEventListener('click', function () {
            currentYearIndex = parseInt(this.dataset.yearIndex);
            updateYearSelection();
            showCurrentLayer();
        });
    });

    showCurrentLayer();
}

map1.on("load", function () {
    initializeProjectionLayers();


    document.getElementById('map1-slider').style.display = 'none';
});