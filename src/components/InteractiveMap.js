import React, { useEffect, useMemo, useState } from 'react';
import { Platform, Pressable, StyleSheet, Text, View } from 'react-native';
import { Ionicons } from '@expo/vector-icons';
import { colors } from '../theme';

export const STORE_LOCATION = {
  lat: 13.7465,
  lng: 100.5347,
  label: 'BOUTIQUE Flagship Store (สยาม)',
};

const CENTER_LAT = 13.7563;
const CENTER_LNG = 100.5018;
const LAT_SPAN = 0.12;
const LNG_SPAN = 0.14;

function buildLeafletHtml({ mode, pin, storePin, destPin, courierPin }) {
  const center =
    mode === 'picker'
      ? pin || { lat: CENTER_LAT, lng: CENTER_LNG }
      : courierPin || destPin || storePin || { lat: CENTER_LAT, lng: CENTER_LNG };

  const safeData = JSON.stringify({ mode, pin, storePin, destPin, courierPin, center });

  return `<!DOCTYPE html>
<html>
<head>
  <meta charset="utf-8" />
  <meta name="viewport" content="width=device-width, initial-scale=1.0" />
  <link rel="stylesheet" href="https://unpkg.com/leaflet@1.9.4/dist/leaflet.css" />
  <script src="https://unpkg.com/leaflet@1.9.4/dist/leaflet.js"></script>
  <style>
    html, body, #map { margin: 0; padding: 0; width: 100%; height: 100%; font-family: sans-serif; }
    .pin-badge {
      background: #0F2942; color: #fff; padding: 4px 8px; border-radius: 12px;
      font-size: 11px; font-weight: 700; white-space: nowrap; border: 2px solid #fff;
      box-shadow: 0 2px 6px rgba(0,0,0,0.25);
    }
    .pin-dest { background: #D95360; }
    .pin-truck { background: #1B7F4E; }
  </style>
</head>
<body>
  <div id="map"></div>
  <script>
    var cfg = ${safeData};
    var map = L.map('map', { zoomControl: true }).setView([cfg.center.lat, cfg.center.lng], 13);
    L.tileLayer('https://{s}.tile.openstreetmap.org/{z}/{x}/{y}.png', {
      maxZoom: 19,
      attribution: '&copy; OpenStreetMap'
    }).addTo(map);

    function makeIcon(text, cls) {
      return L.divIcon({
        className: '',
        html: '<div class="pin-badge ' + (cls || '') + '">' + text + '</div>',
        iconAnchor: [30, 12]
      });
    }

    if (cfg.mode === 'picker') {
      var marker = L.marker([cfg.center.lat, cfg.center.lng], {
        draggable: true,
        icon: makeIcon('จุดจัดส่ง', 'pin-dest')
      }).addTo(map);

      function emit(lat, lng) {
        window.parent.postMessage({ type: 'MAP_PIN_SELECTED', lat: Number(lat.toFixed(6)), lng: Number(lng.toFixed(6)) }, '*');
      }

      map.on('click', function(e) {
        marker.setLatLng(e.latlng);
        emit(e.latlng.lat, e.latlng.lng);
      });
      marker.on('dragend', function() {
        var pos = marker.getLatLng();
        emit(pos.lat, pos.lng);
      });
    } else {
      var pts = [];
      if (cfg.storePin) {
        L.marker([cfg.storePin.lat, cfg.storePin.lng], { icon: makeIcon('ร้านค้า', '') }).addTo(map);
        pts.push([cfg.storePin.lat, cfg.storePin.lng]);
      }
      if (cfg.destPin) {
        L.marker([cfg.destPin.lat, cfg.destPin.lng], { icon: makeIcon('ปลายทาง', 'pin-dest') }).addTo(map);
        pts.push([cfg.destPin.lat, cfg.destPin.lng]);
      }
      if (pts.length === 2) {
        L.polyline(pts, { color: '#0F2942', weight: 3, dashArray: '6, 6' }).addTo(map);
        map.fitBounds(pts, { padding: [32, 32] });
      }
      if (cfg.courierPin) {
        L.marker([cfg.courierPin.lat, cfg.courierPin.lng], { icon: makeIcon('รถขนส่ง', 'pin-truck') }).addTo(map);
      }
    }
  </script>
</body>
</html>`;
}

function toPercent(lat, lng) {
  const x = Math.max(8, Math.min(92, ((lng - (CENTER_LNG - LNG_SPAN / 2)) / LNG_SPAN) * 100));
  const y = Math.max(10, Math.min(90, (1 - (lat - (CENTER_LAT - LAT_SPAN / 2)) / LAT_SPAN) * 100));
  return { left: `${x}%`, top: `${y}%` };
}

export function InteractiveMap({
  mode = 'picker',
  pin,
  onSelectPin,
  storePin = STORE_LOCATION,
  destPin,
  courierPin,
  height = 240,
}) {
  const [canvasSize, setCanvasSize] = useState({ width: 320, height });

  useEffect(() => {
    if (Platform.OS !== 'web' || mode !== 'picker' || !onSelectPin) return undefined;
    const onMessage = (event) => {
      const data = event?.data;
      if (data?.type === 'MAP_PIN_SELECTED' && typeof data.lat === 'number' && typeof data.lng === 'number') {
        onSelectPin({
          lat: data.lat,
          lng: data.lng,
          label: `พิกัด ${data.lat.toFixed(4)}, ${data.lng.toFixed(4)}`,
        });
      }
    };
    window.addEventListener('message', onMessage);
    return () => window.removeEventListener('message', onMessage);
  }, [mode, onSelectPin]);

  const html = useMemo(
    () => buildLeafletHtml({ mode, pin, storePin, destPin, courierPin }),
    [mode, pin, storePin, destPin, courierPin]
  );

  if (Platform.OS === 'web') {
    return (
      <View style={[styles.webFrameWrap, { height }]}>
        {React.createElement('iframe', {
          srcDoc: html,
          title: mode === 'picker' ? 'Address Map Picker' : 'Order Tracking Map',
          style: {
            width: '100%',
            height: '100%',
            border: 'none',
            borderRadius: 14,
          },
        })}
      </View>
    );
  }

  const handleNativeTap = (evt) => {
    if (mode !== 'picker' || !onSelectPin) return;
    const { locationX, locationY } = evt.nativeEvent;
    const rx = Math.max(0, Math.min(1, locationX / Math.max(1, canvasSize.width)));
    const ry = Math.max(0, Math.min(1, locationY / Math.max(1, canvasSize.height)));
    const lat = Number((CENTER_LAT - LAT_SPAN / 2 + (1 - ry) * LAT_SPAN).toFixed(6));
    const lng = Number((CENTER_LNG - LNG_SPAN / 2 + rx * LNG_SPAN).toFixed(6));
    onSelectPin({
      lat,
      lng,
      label: `พิกัด ${lat.toFixed(4)}, ${lng.toFixed(4)}`,
    });
  };

  const activePin = pin || { lat: CENTER_LAT, lng: CENTER_LNG };
  const pinPos = toPercent(activePin.lat, activePin.lng);
  const storePos = storePin ? toPercent(storePin.lat, storePin.lng) : null;
  const destPos = destPin ? toPercent(destPin.lat, destPin.lng) : null;
  const courierPos = courierPin ? toPercent(courierPin.lat, courierPin.lng) : null;

  return (
    <Pressable
      onPress={handleNativeTap}
      onLayout={(e) => setCanvasSize(e.nativeEvent.layout)}
      style={[styles.nativeCanvas, { height }]}
    >
      <View style={styles.gridRow} />
      <View style={[styles.gridRow, { top: '66%' }]} />
      <View style={styles.gridCol} />
      <View style={[styles.gridCol, { left: '66%' }]} />

      {mode === 'picker' ? (
        <View style={[styles.markerWrap, pinPos]}>
          <View style={[styles.markerBadge, styles.markerDest]}>
            <Ionicons name="location" size={14} color={colors.white} />
            <Text style={styles.markerText}>จุดจัดส่ง</Text>
          </View>
        </View>
      ) : (
        <>
          {storePos ? (
            <View style={[styles.markerWrap, storePos]}>
              <View style={styles.markerBadge}>
                <Ionicons name="storefront" size={12} color={colors.white} />
                <Text style={styles.markerText}>ร้านค้า</Text>
              </View>
            </View>
          ) : null}
          {destPos ? (
            <View style={[styles.markerWrap, destPos]}>
              <View style={[styles.markerBadge, styles.markerDest]}>
                <Ionicons name="home" size={12} color={colors.white} />
                <Text style={styles.markerText}>ปลายทาง</Text>
              </View>
            </View>
          ) : null}
          {courierPos ? (
            <View style={[styles.markerWrap, courierPos]}>
              <View style={[styles.markerBadge, styles.markerTruck]}>
                <Ionicons name="car" size={12} color={colors.white} />
                <Text style={styles.markerText}>กำลังส่ง</Text>
              </View>
            </View>
          ) : null}
        </>
      )}

      {mode === 'picker' ? (
        <View style={styles.tapHint}>
          <Text style={styles.tapHintText}>แตะบนแผนที่เพื่อย้ายหมุด</Text>
        </View>
      ) : null}
    </Pressable>
  );
}

const styles = StyleSheet.create({
  webFrameWrap: {
    width: '100%',
    borderRadius: 14,
    overflow: 'hidden',
    borderWidth: 1,
    borderColor: colors.line,
    backgroundColor: '#E7EEF4',
  },
  nativeCanvas: {
    width: '100%',
    borderRadius: 14,
    borderWidth: 1,
    borderColor: colors.line,
    backgroundColor: '#E9F0F6',
    overflow: 'hidden',
    position: 'relative',
  },
  gridRow: {
    position: 'absolute',
    top: '33%',
    left: 0,
    right: 0,
    height: 2,
    backgroundColor: 'rgba(255,255,255,0.75)',
  },
  gridCol: {
    position: 'absolute',
    left: '33%',
    top: 0,
    bottom: 0,
    width: 2,
    backgroundColor: 'rgba(255,255,255,0.75)',
  },
  markerWrap: {
    position: 'absolute',
    transform: [{ translateX: -34 }, { translateY: -14 }],
  },
  markerBadge: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: 4,
    backgroundColor: colors.navy,
    paddingHorizontal: 8,
    paddingVertical: 4,
    borderRadius: 14,
    borderWidth: 1.5,
    borderColor: colors.white,
  },
  markerDest: { backgroundColor: colors.accent },
  markerTruck: { backgroundColor: colors.success },
  markerText: { color: colors.white, fontSize: 10, fontWeight: '800' },
  tapHint: {
    position: 'absolute',
    bottom: 8,
    alignSelf: 'center',
    backgroundColor: 'rgba(15, 41, 66, 0.78)',
    paddingHorizontal: 10,
    paddingVertical: 4,
    borderRadius: 12,
  },
  tapHintText: { color: colors.white, fontSize: 11, fontWeight: '700' },
});
