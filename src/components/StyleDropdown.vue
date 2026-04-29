<script setup lang="ts">
const emit = defineEmits(['update:style']);

const styles = [
  {
    name: 'MapLibre',
    url: 'https://demotiles.maplibre.org/style.json',
  },
  {
    name: 'Maptiler',
    url: 'https://api.maptiler.com/maps/77c09ec9-7fd5-4622-9997-0304ad25b620/style.json?key=Q1ccDNKktmjNBdazPWHD',
  },
  {
    name: '公司服務',
    url: 'https://ncdrccra.richitech.com.tw/files/styles/emap.json',
  },
];

const changeStyle = (event: Event) => {
  const value = (event.target as HTMLSelectElement).value;
  emit('update:style', value);
};
</script>

<template>
  <div>
    <select @change="changeStyle($event)">
      <option v-for="style in styles" :key="style.name" :value="style.url">
        {{ style.name }}
      </option>
    </select>
  </div>
</template>

<style lang="scss" scoped></style>
