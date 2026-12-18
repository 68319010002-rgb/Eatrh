import React, { useEffect, useState } from 'react';
import { Image, Linking, Platform, Pressable, StyleSheet, Text, View } from 'react-native';
import { Ionicons } from '@expo/vector-icons';
import { colors } from '../theme';

export function ProductVideoPlayer({ videoUrl, posterUrl, title }) {
  const [playing, setPlaying] = useState(false);
  const [progress, setProgress] = useState(0);

  useEffect(() => {
    if (Platform.OS === 'web' || !playing) return undefined;
    const timer = setInterval(() => {
      setProgress((prev) => {
        if (prev >= 100) {
          setPlaying(false);
          return 0;
        }
        return prev + 5;
      });
    }, 300);
    return () => clearInterval(timer);
  }, [playing]);

  if (!videoUrl) return null;

  if (Platform.OS === 'web') {
    return (
      <View style={styles.webWrap}>
        {React.createElement('video', {
          src: videoUrl,
          poster: posterUrl,
          controls: true,
          playsInline: true,
          preload: 'metadata',
          style: {
            width: '100%',
            height: 220,
            borderRadius: 14,
            backgroundColor: '#0F2942',
            objectFit: 'cover',
          },
        })}
      </View>
    );
  }

  return (
    <View style={styles.nativeWrap}>
      <Image source={{ uri: posterUrl }} style={styles.poster} />
      <View style={styles.overlay}>
        <Pressable style={styles.playBtn} onPress={() => setPlaying((p) => !p)}>
          <Ionicons name={playing ? 'pause' : 'play'} size={24} color={colors.white} />
        </Pressable>
        <Text style={styles.videoTitle} numberOfLines={1}>
          {playing ? `กำลังเล่นรีวิว: ${title}` : 'กดเล่นวิดีโอรีวิวสินค้า'}
        </Text>
      </View>
      <View style={styles.controlsBar}>
        <View style={styles.progressTrack}>
          <View style={[styles.progressFill, { width: `${progress}%` }]} />
        </View>
        <Pressable
          style={styles.openExternal}
          onPress={() => Linking.openURL(videoUrl).catch(() => {})}
        >
          <Ionicons name="open-outline" size={14} color={colors.navy} />
          <Text style={styles.openExternalText}>เปิดวิดีโอเต็ม</Text>
        </Pressable>
      </View>
    </View>
  );
}

const styles = StyleSheet.create({
  webWrap: {
    marginTop: 10,
    borderRadius: 14,
    overflow: 'hidden',
    borderWidth: 1,
    borderColor: colors.line,
    backgroundColor: colors.navy,
  },
  nativeWrap: {
    marginTop: 10,
    borderRadius: 14,
    overflow: 'hidden',
    borderWidth: 1,
    borderColor: colors.line,
    backgroundColor: colors.surface,
  },
  poster: {
    width: '100%',
    height: 190,
    backgroundColor: '#E7EEF4',
  },
  overlay: {
    position: 'absolute',
    top: 0,
    left: 0,
    right: 0,
    height: 190,
    backgroundColor: 'rgba(15, 41, 66, 0.36)',
    alignItems: 'center',
    justifyContent: 'center',
    gap: 8,
    paddingHorizontal: 16,
  },
  playBtn: {
    width: 54,
    height: 54,
    borderRadius: 27,
    backgroundColor: colors.accent,
    alignItems: 'center',
    justifyContent: 'center',
    borderWidth: 2,
    borderColor: colors.white,
  },
  videoTitle: {
    color: colors.white,
    fontSize: 13,
    fontWeight: '700',
  },
  controlsBar: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: 10,
    paddingHorizontal: 12,
    paddingVertical: 10,
    backgroundColor: colors.bg,
  },
  progressTrack: {
    flex: 1,
    height: 6,
    borderRadius: 3,
    backgroundColor: colors.line,
    overflow: 'hidden',
  },
  progressFill: {
    height: '100%',
    backgroundColor: colors.accent,
  },
  openExternal: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: 4,
  },
  openExternalText: {
    fontSize: 12,
    fontWeight: '700',
    color: colors.navy,
  },
});
