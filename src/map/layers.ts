const industryUrl =
  'https://richimap1.richitech.com.tw/arcgis/services/CBB_Practice/CBB_Practice_Industry_84/MapServer/WMSServer?' +
  'REQUEST=GetMap&' +
  'VERSION=1.3.0&' +
  'LAYERS=0&' +
  'STYLES=&' +
  'FORMAT=image/png&' +
  'TRANSPARENT=true&' +
  'CRS=EPSG:3857&' +
  'WIDTH=256&' +
  'HEIGHT=256&' +
  'BBOX={bbox-epsg-3857}';

export const layerConfigs = [
  {
    sourceId: 'industry',
    sourceType: 'raster',
    tiles: [industryUrl],
    tileSize: 256,
    layerId: 'industry-layer',
    layerType: 'raster',
    paint: {
      'raster-opacity': 1,
    },
    title: '工業區範圍',
    visible: false,
    opacity: 100,
  },
  {
    sourceId: 'earthquake',
    sourceType: 'geojson',
    data: 'https://earthquake.usgs.gov/earthquakes/feed/v1.0/summary/all_month.geojson',
    cluster: true,
    clusterMaxZoom: 10,
    clusterRadius: 50,
    generateId: true,
    layerId: 'earthquake-layer',
    clusterLayers: [
      {
        layerId: 'earthquake-clusters',
        layerType: 'circle',
        filter: ['has', 'point_count'],
        paint: {
          'circle-radius': ['step', ['get', 'point_count'], 30, 30, 35, 100, 40],
          'circle-color': [
            'step',
            ['get', 'point_count'],
            '#51bbd6',
            30,
            '#f1f075',
            100,
            '#f28cb1',
          ],
          'circle-opacity': 1,
        },
      },
      {
        layerId: 'earthquake-unclustered',
        layerType: 'circle',
        filter: ['!', ['has', 'point_count']],
        paint: {
          'circle-radius': 8,
          'circle-color': ['step', ['get', 'mag'], '#4CAF50', 3.01, '#FBC02D', 7.01, '#D32F2F'],
          'circle-opacity': 1,
          'circle-stroke-width': ['case', ['boolean', ['feature-state', 'clicked'], false], 3, 0],
          'circle-stroke-color': '#00CCFF',
        },
      },
      {
        layerId: 'earthquake-cluster-count',
        layerType: 'symbol',
        filter: ['has', 'point_count'],
        layout: {
          'text-field': '{point_count}',
          'text-size': 12,
        },
      },
    ],
    title: '地震',
    visible: false,
    opacity: 100,
  },
  {
    sourceId: 'cadastral',
    sourceType: 'vector',
    tiles: ['https://bip.richitech.com.tw/tiles/bipCadastral/{z}/{x}/{y}.pbf'],
    tileSize: 512,
    layerId: 'cadastral-layer',
    layerType: 'fill',
    sourceLayer: 'cadastral',
    paint: {
      'fill-color': '#ffd338',
      'fill-opacity': 0.7,
      'fill-outline-color': '#6E6E6E',
    },
    title: '地籍',
    visible: false,
    opacity: 70,
  },
  {
    sourceId: 'soilLiquefaction',
    sourceType: 'geojson',
    data: '/data/polygon.json',
    layerId: 'soilLiquefaction-layer',
    layerType: 'fill',
    paint: {
      'fill-color': '#6C5CE7',
      'fill-opacity': 1,
    },
    title: '土壤液化潛勢',
    visible: false,
    opacity: 100,
  },
  {
    sourceId: 'county-simplify',
    sourceType: 'geojson',
    data: 'https://ncdr3d.richitech.com.tw/Files/disp/AdministrativeDistrict/MOI_W84_COUNTY_SIMPLIFY.json',
    layerId: 'county-simplify-layer',
    layerType: 'line',
    paint: {
      'line-color': '#ffffff',
      'line-width': 1.33333,
      'line-opacity': 1,
    },
    textLayer: {
      id: 'county-simplify-label',
      type: 'symbol',
      source: 'county-simplify',
      layout: {
        'text-field': ['get', 'COUNTYNAME'],
        visibility: 'none',
      },
      paint: {
        'text-color': '#ffffff',
        'text-opacity': 1,
      },
    },
    title: '縣市區界 simplify',
    visible: false,
    opacity: 100,
  },
  {
    sourceId: 'county-point',
    sourceType: 'geojson',
    data: 'https://ncdr3d.richitech.com.tw/Files/disp/AdministrativeDistrict/MOI_W84_COUNTY_Point.json',
    layerId: 'county-point-layer',
    layerType: 'line',
    paint: {
      'line-width': 1.33333,
      'line-opacity': 1,
    },
    textLayer: {
      id: 'county-point-label',
      type: 'symbol',
      source: 'county-point',
      layout: {
        'text-field': ['get', 'COUNTYNAME'],
        visibility: 'none',
      },
      paint: {
        'text-color': '#4E4E4E',
        'text-halo-color': '#ffffff',
        'text-opacity': 1,
      },
    },
    title: '縣市區界 point',
    visible: false,
    opacity: 100,
  },
];
