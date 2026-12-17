import { useMemo } from 'react';
import { View } from 'react-native';

function hashSeed(value) {
  let hash = 2166136261;
  for (let i = 0; i < value.length; i += 1) {
    hash ^= value.charCodeAt(i);
    hash = Math.imul(hash, 16777619);
  }
  return hash >>> 0;
}

function buildBits(value) {
  const size = 25;
  const bits = Array(size * size).fill(false);
  let seed = hashSeed(value || 'smart-fashion');
  const rand = () => {
    seed = (Math.imul(seed, 1664525) + 1013904223) >>> 0;
    return seed / 4294967296;
  };

  const finder = (originX, originY) => {
    for (let row = 0; row < 7; row += 1) {
      for (let col = 0; col < 7; col += 1) {
        const edge = row === 0 || row === 6 || col === 0 || col === 6;
        const core = row >= 2 && row <= 4 && col >= 2 && col <= 4;
        bits[(originY + row) * size + (originX + col)] = edge || core;
      }
    }
  };

  finder(0, 0);
  finder(size - 7, 0);
  finder(0, size - 7);

  for (let index = 0; index < bits.length; index += 1) {
    const x = index % size;
    const y = Math.floor(index / size);
    const inFinder =
      (x < 8 && y < 8) || (x > size - 9 && y < 8) || (x < 8 && y > size - 9);
    if (!inFinder) {
      bits[index] = rand() > 0.52;
    }
  }

  return bits;
}

export function FakeQr({ value, pixel = 7 }) {
  const bits = useMemo(() => buildBits(value), [value]);
  const cells = 25;

  return (
    <View
      style={{
        backgroundColor: '#FFFFFF',
        padding: 12,
        borderWidth: 1,
        borderColor: '#E4E4E4',
      }}
    >
      <View style={{ width: cells * pixel, height: cells * pixel, flexDirection: 'row', flexWrap: 'wrap' }}>
        {bits.map((filled, index) => (
          <View
            key={index}
            style={{
              width: pixel,
              height: pixel,
              backgroundColor: filled ? '#111111' : '#FFFFFF',
            }}
          />
        ))}
      </View>
    </View>
  );
}
