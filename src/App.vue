<script setup lang="ts">
import { ref, onMounted } from 'vue';
import maplibregl from 'maplibre-gl';
import 'maplibre-gl/dist/maplibre-gl.css';
import type { GeoJSONSource } from 'maplibre-gl';
import StyleDropdown from '@/components/StyleDropdown.vue';
import LayerSetting from '@/components/LayerSetting.vue';
import { layerConfigs } from '@/map/layers';

let map: maplibregl.Map;

const configs = ref<any[]>([]);

let clickedEarthquakeId: string | number | null = null;

// 設定 popup
const popup = new maplibregl.Popup({
  closeButton: true,
  closeOnClick: false,
});

// 加入供排序之空圖層
const addEmptyOrderLayers = () => {
  const emptyLayerIds = ['line-top', 'circle-top', 'symbol-top'];

  emptyLayerIds.forEach((id) => {
    if (!map.getLayer(id)) {
      map.addLayer({
        id: id,
        type: 'background',
        layout: { visibility: 'none' },
      });
    }
  });
};

// 設定監聽事件
const setupEventListeners = () => {
  // 監聽底圖切換完成
  map.on('style.load', () => {
    refreshLayers();
  });

  // 點選地震叢集
  map.on('click', 'earthquake-clusters', (e) => {
    clickCluster(e);
  });

  // 地震 popup
  map.on('click', 'earthquake-unclustered', (e) => {
    clickEarthquakePoint(e);
  });

  // 設定地圖圖層滑鼠樣式
  map.on('mouseenter', ['earthquake-unclustered', 'earthquake-clusters'], () => {
    map.getCanvas().style.cursor = 'pointer';
  });

  map.on('mouseleave', ['earthquake-unclustered', 'earthquake-clusters'], () => {
    map.getCanvas().style.cursor = '';
  });

  // 移除地震點 highlight & popup
  map.on('click', (e) => {
    if (!map.getSource('earthquake')) {
      return;
    }

    const features = map.queryRenderedFeatures(e.point, {
      layers: ['earthquake-unclustered'],
    });

    if (features.length === 0) {
      if (clickedEarthquakeId) {
        map.setFeatureState({ source: 'earthquake', id: clickedEarthquakeId! }, { clicked: false });
        clickedEarthquakeId = null;

        popup.remove();
      }
    }
  });
};

// 點擊地震單點
const clickEarthquakePoint = (e: any) => {
  const feature = e.features![0];

  if (!feature) {
    return;
  }

  // 移除之前點選的地震點 highlight
  if (clickedEarthquakeId) {
    map.setFeatureState({ source: 'earthquake', id: clickedEarthquakeId }, { clicked: false });
  }

  // highlight 地震點
  clickedEarthquakeId = feature.id;
  map.setFeatureState({ source: 'earthquake', id: clickedEarthquakeId! }, { clicked: true });

  // 移動至該點
  const coordinates = (feature.geometry as GeoJSON.Point).coordinates;

  map.flyTo({
    center: [coordinates[0]!, coordinates[1]!],
    speed: 1.2,
    curve: 1.4,
    essential: true,
  });

  // popup 資訊
  const { mag, time, place } = feature.properties;

  popup
    .setLngLat(e.lngLat)
    .setHTML(
      `
      <div style="padding: 5px;">
        <h4 style="margin: 0 0 5px 0; color: #e74c3c;">地震資訊</h4>
        <p><b>規模：</b> ${mag}</p>
        <p><b>地點：</b> ${place}</p>
        <p><b>時間：</b> ${new Date(time).toLocaleString()}</p>
      </div>
    `,
    )
    .addTo(map);
};

// 點擊地震叢集
const clickCluster = async (e: any) => {
  const featrues = map.queryRenderedFeatures(e.point, {
    layers: ['earthquake-clusters'],
  });

  if (!featrues.length) {
    return;
  }

  const feature = featrues[0];
  const clusterId = feature?.properties.cluster_id;
  const source = map.getSource('earthquake') as GeoJSONSource;

  const clusterZoom = await source.getClusterExpansionZoom(clusterId);

  const coordinates = (feature!.geometry as GeoJSON.Point).coordinates;

  map.easeTo({
    center: [coordinates[0]!, coordinates[1]!],
    zoom: clusterZoom + 0.5,
    duration: 1000,
  });
};

// 更改底圖
const handleChangeStyle = (url: string) => {
  if (map) {
    map.setStyle(url);
  }
};

// 動態加入/顯示圖層
const handleLayerToggle = (sourceId: string, isChecked: boolean) => {
  const source = map.getSource(sourceId);
  const targetConfig = configs.value.find((config: any) => config.sourceId === sourceId);
  const targetLayers: string[] = [];

  if (targetConfig.cluster && targetConfig.clusterLayers) {
    targetConfig.clusterLayers.forEach((subLayer: any) => targetLayers.push(subLayer.layerId));
  } else {
    targetLayers.push(targetConfig.layerId);
    if (targetConfig.textLayer) {
      targetLayers.push(targetConfig.textLayer.id);
    }
  }

  // 加入圖層
  if (isChecked) {
    if (targetConfig) {
      handleAddSource(targetConfig);
      handleAddLayer(targetConfig);
    }
  }

  // set visibility
  const visibility = isChecked ? 'visible' : 'none';
  targetLayers.forEach((id) => {
    if (map.getLayer(id)) {
      map.setLayoutProperty(id, 'visibility', visibility);
    }
  });
};

// 加入 source
const handleAddSource = (config: any) => {
  if (map.getSource(config.sourceId)) {
    return;
  }

  const sourceOptions: any = {
    type: config.sourceType,
  };

  if (config.sourceType === 'geojson') {
    sourceOptions.data = config.data;
    if (config.cluster) {
      sourceOptions.cluster = config.cluster;
      sourceOptions.clusterMaxZoom = config.clusterMaxZoom;
      sourceOptions.clusterRadius = config.clusterRadius;
    }
    if (config.generateId) {
      sourceOptions.generateId = config.generateId;
    }
  } else if (config.sourceType === 'raster' || config.sourceType === 'vector') {
    sourceOptions.tiles = config.tiles;
    sourceOptions.tileSize = config.tileSize;
  }

  map.addSource(config.sourceId, sourceOptions);
};

// 加入圖層
const handleAddLayer = (config: any) => {
  const createLayerObj = (
    layerConfig: any,
    sourceId: string,
    sourceType: string,
    sourceLayer?: string,
  ) => {
    const obj: any = {
      id: layerConfig.layerId,
      type: layerConfig.layerType,
      source: sourceId,
      paint: layerConfig.paint || {},
      layout: {
        ...layerConfig.layout,
        visibility: 'visible',
      },
    };

    if (layerConfig.filter) {
      obj.filter = layerConfig.filter;
    }

    if (sourceType === 'vector') {
      obj['source-layer'] = sourceLayer;
    }

    return obj;
  };

  if (config.cluster && config.clusterLayers) {
    config.clusterLayers.forEach((subLayer: any) => {
      if (map.getLayer(subLayer.layerId)) {
        return;
      }

      const layerObj = createLayerObj(subLayer, config.sourceId, config.sourceType);
      const beforeId = getBeforeId(subLayer);
      map.addLayer(layerObj, beforeId);
    });
  } else {
    if (map.getLayer(config.layerId)) {
      return;
    }

    const layerObj = createLayerObj(config, config.sourceId, config.sourceType, config.sourceLayer);
    const beforeId = getBeforeId(config);
    map.addLayer(layerObj, beforeId);

    if (config.textLayer) {
      const textLayerObj = {
        ...config.textLayer,
        layout: {
          ...config.textLayer.layout,
          visibility: 'visible',
        },
      };

      map.addLayer(textLayerObj);
    }
  }
};

// 圖層排序
const getBeforeId = (config: any) => {
  if (config.layerType === 'fill') {
    return 'line-top';
  } else if (config.layerType === 'line') {
    return 'circle-top';
  } else if (config.layerType === 'circle') {
    return 'symbol-top';
  }
};

// 改變圖層透明度
const handleOpacityChange = (layerConfig: any) => {
  if (layerConfig.opacity > 100) {
    layerConfig.opacity = 100;
  }
  if (layerConfig.opacity < 0) {
    layerConfig.opacity = 0;
  }

  const opacityValue = layerConfig.opacity / 100;

  let targetLayers = [];

  if (layerConfig.cluster && layerConfig.clusterLayers) {
    targetLayers = layerConfig.clusterLayers;
  } else {
    targetLayers.push(layerConfig);
    if (layerConfig.textLayer) {
      targetLayers.push(layerConfig.textLayer);
    }
  }

  targetLayers.forEach((layer: any) => {
    let opacityProperty = '';
    if (layer.layerType === 'symbol') {
      opacityProperty = 'text-opacity';
    } else {
      opacityProperty = `${layer.layerType}-opacity`;
    }

    map.setPaintProperty(layer.layerId, opacityProperty, opacityValue);
  });
};

// 底圖切換時載入已勾選圖層
const refreshLayers = async () => {
  // 加入空圖層以利排序
  addEmptyOrderLayers();

  // 清空選取的地圖點及關閉 popup
  clickedEarthquakeId = null;
  popup.remove();

  configs.value.forEach((config) => {
    if (config.visible) {
      if (map.getSource(config.sourceId)) {
        return;
      }
      handleAddSource(config);
      handleAddLayer(config);
    }
  });
};

onMounted(() => {
  // 建立地圖
  map = new maplibregl.Map({
    container: 'map',
    style: 'https://demotiles.maplibre.org/style.json',
    center: [121, 23.5],
    zoom: 7,
  });

  map.on('load', () => {
    // 加入縮放按鈕 & 指北針
    map.addControl(new maplibregl.NavigationControl(), 'top-right');

    // 加入三個空圖層以利排序
    addEmptyOrderLayers();
  });

  // 圖層資料
  configs.value = layerConfigs;

  // 加入監聽事件
  setupEventListeners();
});
</script>

<template>
  <div id="map"></div>
  <StyleDropdown @update:style="handleChangeStyle" class="styleDropdown"></StyleDropdown>
  <LayerSetting
    :layerConfigs="configs"
    @toggleCheckbox="handleLayerToggle"
    @update:opacity="handleOpacityChange"
    class="layerSetting"
  ></LayerSetting>
</template>

<style lang="scss" scoped>
#map {
  width: 100%;
  height: 100vh;
}

.styleDropdown {
  position: absolute;
  top: 30px;
  right: 100px;
}

.layerSetting {
  position: absolute;
  top: 30px;
  left: 30px;
}
</style>
