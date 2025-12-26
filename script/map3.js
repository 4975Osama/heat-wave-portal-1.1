// mapboxgl.accessToken = 'pk.eyJ1Ijoic2FyaW0yNDAiLCJhIjoiY2xxbnZhbGNtMWNtZzJrcDl2amk5bndjbiJ9.K-VQe8qVvIij9URoQR0WaA';
// const map3 = new mapboxgl.Map({
//     container: 'map3',
//     style: 'mapbox://styles/mapbox/outdoors-v12',
//     center: [70, 30],
//     zoom: 4,
// });

// // ----------------------------------------------------------------------GeoServer URL and month configuration----------------------------------------------------------------
// const months = ["20250101", "20250201", "20250301", "20250401", "20250501", "20250601"];
// const monthNames = ["Jan25", "Feb25", "Mar25", "Apr25", "May25", "Jun25"];

// // ----------------------------------------------Function to create slider layers dynamically---------------------------------------------------------------------------
// const neoc_proj_relhumidity_global = Array.from({ length: 6 }, (_, index) => {
//     const id = `neoc_proj_relhumidity_global_${months[index]}`;
//     return {
//         source: {
//             id,
//             type: "raster",
//             tiles: [
//                 `${geoServerProdURL}/neoc_projections/wms?service=WMS&version=1.3.0&request=GetMap&layers=neoc_projections:${id}&bbox={bbox-epsg-3857}&width=767&height=768&srs=EPSG:3857&transparent=true&styles=&format=image/png`,
//             ],
//         },
//         layers: [
//             {
//                 id,
//                 type: "raster",
//                 source: id,
//                 paint: {
//                     "raster-opacity": index === 0 ? 1 : 0,
//                     "raster-opacity-transition": { duration: 500 },
//                 },
//                 layout: { visibility: "visible" },
//             },
//         ],
//         date: monthNames[index],
//     };
// });

// // -------------------------------------------------------------------------------------Add layers to map on load-------------------------------------------------------------------
// map3.on('load', () => {
//     // Add animation layers first (they will be at the bottom)
//     neoc_proj_relhumidity_global.forEach((config) => {
//         const { source, layers } = config;
//         map3.addSource(source.id, {
//             type: source.type,
//             tiles: source.tiles,
//             tileSize: 256,
//         });

//         layers.forEach((layer) => {
//             map3.addLayer(layer);
//         });
//     });

//     // Add boundary layers last (they will be on top)
//     map3.addSource('nat-boundary', {
//         type: 'geojson',
//         data: 'http://172.18.1.4:8080/geoserver/abdul_sattar/ows?service=WFS&version=1.0.0&request=GetFeature&typeName=abdul_sattar%3ANational_Boundary&outputFormat=application%2Fjson',
//     });

//     map3.addLayer({
//         id: 'National_Boundary-layer',
//         type: 'line',
//         source: 'nat-boundary',
//         paint: {
//             'line-color': '#FF0000',
//             'line-width': 2,
//         }
//     });

//     map3.addSource('dist-boundary', {
//         type: 'geojson',
//         data: 'http://172.18.1.4:8080/geoserver/abdul_sattar/ows?service=WFS&version=1.0.0&request=GetFeature&typeName=abdul_sattar%3ADistrict_Boundary&outputFormat=application%2Fjson',
//     });

//     map3.addLayer({
//         id: 'District_Boundary-layer',
//         type: 'line',
//         source: 'dist-boundary',
//         paint: {
//             'line-color': 'black',
//             'line-width': 1,
//         }
//     });

//     // Populate the slider dynamically
//     const slider = document.getElementById('month-slider');
//     slider.max = months.length - 1;

//     // Add labels for the slider with spacing
//     const sliderLabelsContainer = document.getElementById('slider-labels');
//     sliderLabelsContainer.innerHTML = "";
//     monthNames.forEach((month) => {
//         const label = document.createElement('span');
//         label.textContent = month;
//         label.classList.add('slider-label');
//         sliderLabelsContainer.appendChild(label);
//     });

//     // Handle slider input event
//     slider.addEventListener('input', (e) => {
//         const currentLayerIndex = parseInt(e.target.value, 10);
//         neoc_proj_relhumidity_global.forEach((config, index) => {
//             const layerId = config.source.id;
//             map3.setPaintProperty(
//                 layerId,
//                 'raster-opacity',
//                 index === currentLayerIndex ? 1 : 0
//             );
//         });
//     });

//     // Play button functionality
//     const playButton = document.getElementById('play-button');
//     let interval;

//     playButton.addEventListener('click', () => {
//         if (playButton.textContent === 'Play') {
//             playButton.textContent = 'Pause';
//             let currentLayerIndex = parseInt(slider.value, 10);
//             interval = setInterval(() => {
//                 currentLayerIndex = (currentLayerIndex + 1) % months.length;
//                 slider.value = currentLayerIndex;
//                 neoc_proj_relhumidity_global.forEach((config, index) => {
//                     const layerId = config.source.id;
//                     map3.setPaintProperty(
//                         layerId,
//                         'raster-opacity',
//                         index === currentLayerIndex ? 1 : 0
//                     );
//                 });
//             }, 1000);
//         } else {
//             playButton.textContent = 'Play';
//             clearInterval(interval);
//         }
//     });
// });