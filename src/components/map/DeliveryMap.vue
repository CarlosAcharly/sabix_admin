<template>
  <div class="map-container">
    <l-map
      ref="map"
      :center="center"
      :zoom="zoom"
      style="height: 100%; width: 100%;"
      :use-global-leaflet="false"
    >
      <l-tile-layer
        url="https://{s}.tile.openstreetmap.org/{z}/{x}/{y}.png"
        layer-type="base"
        name="OpenStreetMap"
      />
      
      <!-- Marcador de repartidor -->
      <l-marker
        v-if="deliveryLocation"
        :lat-lng="deliveryLocation"
      >
        <l-icon
          icon-url="/delivery-marker.png"
          :icon-size="[32, 32]"
          :icon-anchor="[16, 32]"
        />
        <l-popup>
          <div>
            <strong>{{ deliveryDriverName }}</strong>
            <br />
            <span>Estado: {{ deliveryStatus }}</span>
          </div>
        </l-popup>
      </l-marker>

      <!-- Marcador de destino -->
      <l-marker
        v-if="destination"
        :lat-lng="destination"
      >
        <l-icon
          icon-url="/destination-marker.png"
          :icon-size="[32, 32]"
          :icon-anchor="[16, 32]"
        />
        <l-popup>
          <span>Destino</span>
        </l-popup>
      </l-marker>

      <!-- Ruta del delivery -->
      <l-polyline
        v-if="route"
        :lat-lngs="route"
        color="#7C4DFF"
        :weight="3"
        :opacity="0.8"
      />
    </l-map>
  </div>
</template>

<script setup>
import { ref, watch, onMounted } from 'vue'
import { LMap, LTileLayer, LMarker, LPopup, LIcon, LPolyline } from '@vue-leaflet/vue-leaflet'
import 'leaflet/dist/leaflet.css'

const props = defineProps({
  deliveryLocation: {
    type: Array,
    default: () => [19.4326, -99.1332] // CDMX por defecto
  },
  destination: {
    type: Array,
    default: null
  },
  deliveryDriverName: {
    type: String,
    default: 'Repartidor'
  },
  deliveryStatus: {
    type: String,
    default: 'En Camino'
  },
  route: {
    type: Array,
    default: null
  }
})

const map = ref(null)
const center = ref(props.deliveryLocation || [19.4326, -99.1332])
const zoom = ref(13)

// Actualizar el centro del mapa cuando cambie la ubicación
watch(() => props.deliveryLocation, (newLocation) => {
  if (newLocation) {
    center.value = newLocation
  }
})

// Actualizar el mapa
const updateMap = () => {
  if (map.value) {
    map.value.leafletObject.invalidateSize()
  }
}

onMounted(() => {
  updateMap()
})
</script>

<style scoped>
.map-container {
  height: 100%;
  min-height: 300px;
  width: 100%;
  border-radius: 12px;
  overflow: hidden;
}
</style>