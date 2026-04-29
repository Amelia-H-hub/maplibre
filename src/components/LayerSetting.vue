<script setup lang="ts">
import type { PropType } from 'vue';

const props = defineProps({
  layerConfigs: {
    type: Array as PropType<any[]>,
    default: [],
  },
});

const emit = defineEmits(['toggleCheckbox', 'update:opacity']);

const toggleCheckbox = (sourceId: string, event: Event) => {
  const isChecked = (event.target as HTMLInputElement).checked;
  emit('toggleCheckbox', sourceId, isChecked);
};

const opacityChange = (layer: any) => {
  emit('update:opacity', layer);
};
</script>

<template>
  <div class="layerList">
    <h4>選擇圖層：</h4>
    <ul>
      <li v-for="config in layerConfigs" :key="config.layerId" class="layerList__item">
        <div class="layerList__item--visibility">
          <input
            @change="toggleCheckbox(config.sourceId, $event)"
            v-model="config.visible"
            type="checkbox"
            :id="config.layerId"
          />
          <label :for="config.layerId">{{ config.title }}</label>
        </div>
        <div class="layerList__item--opacity">
          <span>透明度：</span>
          <input
            type="number"
            min="0"
            max="100"
            step="1"
            v-model.number="config.opacity"
            @input="opacityChange(config)"
          />
          <span class="layerList__item--opacity--unit">%</span>
        </div>
      </li>
    </ul>
  </div>
</template>

<style lang="scss" scoped>
.layerList {
  background-color: rgba(255, 255, 255, 0.8);
  backdrop-filter: blur(10px);
  border: 1px solid rgba(255, 255, 255, 0.3);
  border-radius: 8px;
  box-shadow: 0 4px 15px rgba(0, 0, 0, 0.15);
  color: #333;
  padding: 8px;
  width: 250px;

  h4 {
    margin: 0 0 12px 0;
    font-size: 16px;
    border-bottom: 1px solid #ddd;
    padding-bottom: 8px;
  }

  ul {
    list-style: none;
    padding: 0;
    margin: 0;
  }

  &__item {
    margin-bottom: 15px;

    &--visibility {
      display: flex;
      align-items: center;
      gap: 8px;
      cursor: pointer;

      input[type='checkbox'] {
        cursor: pointer;
        width: 16px;
        height: 16px;
      }

      label {
        cursor: pointer;
        font-size: 14px;
        font-weight: 500;
        // 防止文字換行
        white-space: nowrap;
        overflow: hidden;
        text-overflow: ellipsis;
      }
    }

    &--opacity {
      display: flex;
      align-items: center;
      gap: 10px;
      margin-top: 10px;
      margin-left: 25px;
      font-size: 12px;
      color: #666;

      input[type='number'] {
        width: 50px;
        margin: 0 4px;
        padding: 2px 4px;
        border: 1px solid #ccc;
        border-radius: 4px;
        text-align: center;
        background: rgba(255, 255, 255, 0.5);

        // 隱藏上下小箭頭
        &::-webkit-outer-spin-button,
        &::-webkit-inner-spin-button {
          -webkit-appearance: none;
          margin: 0;
        }
      }

      &--unit {
        font-weight: bold;
      }
    }
  }
}
</style>
