import React from 'react';
import { Image, StyleSheet, View } from 'react-native';
import Svg, {
  Circle,
  Ellipse,
  G,
  Line,
  Path,
  Rect,
} from 'react-native-svg';

const PALETTES = {
  bag_granny_tote: { bg: '#F4E8DC', blob: '#E9D4C0' },
  bag_daisy_sling: { bg: '#EBF0E6', blob: '#D6E2CF' },
  flower_bouquet: { bg: '#F7E7E3', blob: '#EED0C8' },
  flower_sunflower_pot: { bg: '#F8EFD8', blob: '#EEDBAA' },
  plushie_bunny: { bg: '#F5EAE7', blob: '#EAD3CD' },
  wearable_bucket_hat: { bg: '#E7EEE5', blob: '#D0DFCC' },
  decor_coasters: { bg: '#F3E9DE', blob: '#E5D3BE' },
  decor_blanket: { bg: '#F4E8E3', blob: '#E7D1C7' },
  keychain_bees: { bg: '#FAF0D6', blob: '#F0DDA6' },
  wearable_cardigan: { bg: '#F2E5DC', blob: '#E4CCB9' },
  plushie_dino: { bg: '#E6EEE4', blob: '#CEE0CA' },
  flower_tulip_stem: { bg: '#F4E8F0', blob: '#E6CEE0' },
};

function StitchTexture() {
  return (
    <G opacity={0.14}>
      <Path d="M12 22 C16 18, 20 18, 24 22" stroke="#8C6C5A" strokeWidth="1.5" fill="none" strokeLinecap="round" />
      <Path d="M132 26 C136 22, 140 22, 144 26" stroke="#8C6C5A" strokeWidth="1.5" fill="none" strokeLinecap="round" />
      <Path d="M16 138 C20 134, 24 134, 28 138" stroke="#8C6C5A" strokeWidth="1.5" fill="none" strokeLinecap="round" />
      <Path d="M128 132 C132 128, 136 128, 140 132" stroke="#8C6C5A" strokeWidth="1.5" fill="none" strokeLinecap="round" />
    </G>
  );
}

function renderArtwork(imageKey, tintColor) {
  const accent = tintColor || '#C86D51';

  switch (imageKey) {
    case 'bag_granny_tote':
      return (
        <G>
          {/* Handles */}
          <Path
            d="M58 62 C58 26, 102 26, 102 62"
            stroke="#B65E42"
            strokeWidth="8"
            strokeLinecap="round"
            fill="none"
          />
          <Path
            d="M58 62 C58 26, 102 26, 102 62"
            stroke="#E7C8B0"
            strokeWidth="3"
            strokeDasharray="4,4"
            strokeLinecap="round"
            fill="none"
          />
          {/* Bag body */}
          <Rect x="34" y="60" width="92" height="72" rx="14" fill="#E9DCC9" stroke="#C5B099" strokeWidth="2.5" />
          {/* Granny squares 3x2 */}
          {[0, 1, 2].map((col) =>
            [0, 1].map((row) => {
              const x = 42 + col * 27;
              const y = 69 + row * 28;
              const c1 = (col + row) % 2 === 0 ? accent : '#6B8068';
              const c2 = (col + row) % 2 === 0 ? '#D4A14E' : '#DCA49B';
              return (
                <G key={`${col}-${row}`}>
                  <Rect x={x} y={y} width="22" height="22" rx="4" fill="#FAF5EE" stroke={c1} strokeWidth="2" />
                  <Rect x={x + 4} y={y + 4} width="14" height="14" rx="3" fill={c1} opacity="0.88" />
                  <Circle cx={x + 11} cy={y + 11} r="4.2" fill={c2} />
                </G>
              );
            })
          )}
        </G>
      );

    case 'bag_daisy_sling':
      return (
        <G>
          {/* Strap */}
          <Path d="M48 64 C48 22, 112 22, 112 64" stroke="#6B8068" strokeWidth="5.5" fill="none" strokeLinecap="round" />
          {/* Sling Pouch */}
          <Rect x="42" y="60" width="76" height="72" rx="22" fill="#F2E9DD" stroke="#C8B9A6" strokeWidth="2.5" />
          <Path d="M42 84 Q80 100 118 84" stroke="#D5C5B2" strokeWidth="2.5" fill="none" />
          {/* Daisies */}
          {[
            { cx: 64, cy: 102, r: 9 },
            { cx: 96, cy: 102, r: 9 },
            { cx: 80, cy: 76, r: 8 },
          ].map((d, i) => (
            <G key={i}>
              {[0, 60, 120, 180, 240, 300].map((deg) => {
                const rad = (deg * Math.PI) / 180;
                return (
                  <Circle
                    key={deg}
                    cx={d.cx + Math.cos(rad) * (d.r * 0.72)}
                    cy={d.cy + Math.sin(rad) * (d.r * 0.72)}
                    r={d.r * 0.45}
                    fill="#FFFFFF"
                    stroke="#E5DCD0"
                    strokeWidth="1"
                  />
                );
              })}
              <Circle cx={d.cx} cy={d.cy} r={d.r * 0.42} fill="#E0B14B" />
            </G>
          ))}
        </G>
      );

    case 'flower_bouquet':
      return (
        <G>
          {/* Kraft paper wrap */}
          <Path d="M42 74 L80 140 L118 74 Z" fill="#D9B48F" stroke="#B68E68" strokeWidth="2" />
          <Path d="M52 70 L80 132 L108 70 L80 62 Z" fill="#FAF5EE" opacity="0.92" />
          {/* Leaves */}
          <Ellipse cx="60" cy="68" rx="12" ry="6" transform="rotate(-35 60 68)" fill="#6B8068" />
          <Ellipse cx="100" cy="68" rx="12" ry="6" transform="rotate(35 100 68)" fill="#6B8068" />
          {/* Roses */}
          {[
            { x: 60, y: 58, c: '#D88D84' },
            { x: 80, y: 46, c: accent },
            { x: 100, y: 58, c: '#E6B7AE' },
            { x: 70, y: 74, c: '#C86D51' },
            { x: 92, y: 74, c: '#D89A91' },
          ].map((f, idx) => (
            <G key={idx}>
              <Circle cx={f.x} cy={f.y} r="13" fill={f.c} />
              <Path
                d={`M${f.x - 6} ${f.y} C${f.x - 6} ${f.y - 6}, ${f.x + 6} ${f.y - 6}, ${f.x + 6} ${f.y} C${f.x + 6} ${f.y + 4}, ${f.x - 3} ${f.y + 4}, ${f.x - 2} ${f.y}`}
                stroke="#FAF5EE"
                strokeWidth="1.8"
                fill="none"
                strokeLinecap="round"
              />
            </G>
          ))}
          {/* Ribbon */}
          <Path d="M62 110 Q80 118 98 110" stroke="#A8543A" strokeWidth="4" fill="none" strokeLinecap="round" />
          <Ellipse cx="72" cy="116" rx="7" ry="4" transform="rotate(-18 72 116)" fill="#C86D51" />
          <Ellipse cx="88" cy="116" rx="7" ry="4" transform="rotate(18 88 116)" fill="#C86D51" />
        </G>
      );

    case 'flower_sunflower_pot':
      return (
        <G>
          {/* Stem */}
          <Rect x="76" y="72" width="8" height="32" rx="4" fill="#6B8068" />
          <Ellipse cx="68" cy="90" rx="10" ry="5" transform="rotate(-25 68 90)" fill="#7D9577" />
          <Ellipse cx="92" cy="90" rx="10" ry="5" transform="rotate(25 92 90)" fill="#7D9577" />
          {/* Petals */}
          {[0, 30, 60, 90, 120, 150, 180, 210, 240, 270, 300, 330].map((deg) => {
            const rad = (deg * Math.PI) / 180;
            return (
              <Ellipse
                key={deg}
                cx={80 + Math.cos(rad) * 20}
                cy={56 + Math.sin(rad) * 20}
                rx="9"
                ry="5"
                transform={`rotate(${deg} ${80 + Math.cos(rad) * 20} ${56 + Math.sin(rad) * 20})`}
                fill="#E3B346"
              />
            );
          })}
          {/* Center */}
          <Circle cx="80" cy="56" r="14" fill="#6E4735" />
          <Circle cx="75" cy="53" r="1.8" fill="#2D211B" />
          <Circle cx="85" cy="53" r="1.8" fill="#2D211B" />
          <Path d="M75 60 Q80 65 85 60" stroke="#FAF5EE" strokeWidth="2" fill="none" strokeLinecap="round" />
          {/* Yarn Pot */}
          <Path d="M56 102 L104 102 L97 136 L63 136 Z" fill="#C86D51" stroke="#A8543A" strokeWidth="2" />
          <Rect x="51" y="96" width="58" height="12" rx="6" fill="#D87D62" stroke="#A8543A" strokeWidth="2" />
          <Line x1="69" y1="108" x2="72" y2="136" stroke="#E7A58F" strokeWidth="2" strokeDasharray="3,3" />
          <Line x1="80" y1="108" x2="80" y2="136" stroke="#E7A58F" strokeWidth="2" strokeDasharray="3,3" />
          <Line x1="91" y1="108" x2="88" y2="136" stroke="#E7A58F" strokeWidth="2" strokeDasharray="3,3" />
        </G>
      );

    case 'plushie_bunny':
      return (
        <G>
          {/* Ears */}
          <Ellipse cx="64" cy="48" rx="9" ry="26" transform="rotate(-12 64 48)" fill="#F3EAE0" stroke="#CFC0B0" strokeWidth="2" />
          <Ellipse cx="64" cy="49" rx="4.5" ry="17" transform="rotate(-12 64 49)" fill="#E6B6AE" />
          <Ellipse cx="96" cy="48" rx="9" ry="26" transform="rotate(12 96 48)" fill="#F3EAE0" stroke="#CFC0B0" strokeWidth="2" />
          <Ellipse cx="96" cy="49" rx="4.5" ry="17" transform="rotate(12 96 49)" fill="#E6B6AE" />
          {/* Body */}
          <Ellipse cx="80" cy="112" rx="26" ry="24" fill="#F3EAE0" stroke="#CFC0B0" strokeWidth="2" />
          {/* Head */}
          <Circle cx="80" cy="78" r="24" fill="#F7F0E8" stroke="#CFC0B0" strokeWidth="2" />
          {/* Face */}
          <Circle cx="71" cy="76" r="2.6" fill="#2D211B" />
          <Circle cx="89" cy="76" r="2.6" fill="#2D211B" />
          <Ellipse cx="65" cy="83" rx="4.5" ry="2.6" fill="#E6B1A8" opacity="0.7" />
          <Ellipse cx="95" cy="83" rx="4.5" ry="2.6" fill="#E6B1A8" opacity="0.7" />
          <Path d="M77 82 L80 85 L83 82" stroke="#9C735B" strokeWidth="2" fill="none" strokeLinecap="round" strokeLinejoin="round" />
          {/* Held Heart */}
          <Path
            d="M80 118 C80 118, 66 109, 66 101 C66 96, 71 94, 75 97 C77 99, 79 101, 80 102 C81 101, 83 99, 85 97 C89 94, 94 96, 94 101 C94 109, 80 118, 80 118 Z"
            fill={accent}
          />
          {/* Paws */}
          <Ellipse cx="66" cy="133" rx="8" ry="5" fill="#F3EAE0" stroke="#CFC0B0" strokeWidth="2" />
          <Ellipse cx="94" cy="133" rx="8" ry="5" fill="#F3EAE0" stroke="#CFC0B0" strokeWidth="2" />
        </G>
      );

    case 'wearable_bucket_hat':
      return (
        <G>
          {/* Crown */}
          <Path d="M48 92 L54 52 Q80 42 106 52 L112 92 Z" fill="#F1E8DC" stroke="#BFB09D" strokeWidth="2" />
          {/* Checker row */}
          {[56, 72, 88].map((x, idx) => (
            <Rect
              key={x}
              x={x}
              y={idx % 2 === 0 ? 64 : 76}
              width="16"
              height="12"
              rx="2"
              fill={idx % 2 === 0 ? '#7D9178' : accent}
              opacity="0.88"
            />
          ))}
          <Rect x="64" y="54" width="16" height="10" rx="2" fill="#7D9178" opacity="0.85" />
          <Rect x="88" y="64" width="16" height="12" rx="2" fill="#7D9178" opacity="0.85" />
          {/* Brim */}
          <Path d="M24 104 Q80 76 136 104 Q112 126 80 126 Q48 126 24 104 Z" fill="#7D9178" stroke="#5E735A" strokeWidth="2" />
          <Path d="M36 103 Q80 86 124 103" stroke="#E7ECE4" strokeWidth="2" strokeDasharray="4,4" fill="none" />
        </G>
      );

    case 'decor_coasters':
      return (
        <G>
          {[
            { y: 112, c: '#C86D51', s: '#A8543A' },
            { y: 98, c: '#6B8068', s: '#52654F' },
            { y: 84, c: '#D4A14E', s: '#B18337' },
            { y: 70, c: '#F1E8DC', s: '#C9B9A5' },
          ].map((item, idx) => (
            <G key={idx}>
              <Ellipse cx="80" cy={item.y} rx="44" ry="15" fill={item.c} stroke={item.s} strokeWidth="2" />
              <Ellipse cx="80" cy={item.y - 2} rx="34" ry="9" fill="none" stroke="#FAF5EE" strokeWidth="1.8" strokeDasharray="4,4" opacity="0.75" />
            </G>
          ))}
        </G>
      );

    case 'decor_blanket':
      return (
        <G>
          <Rect x="28" y="92" width="104" height="36" rx="14" fill="#EFE4D7" stroke="#CBB9A5" strokeWidth="2" />
          <Rect x="32" y="72" width="96" height="30" rx="13" fill="#D8B3A7" stroke="#B78F83" strokeWidth="2" />
          <Rect x="36" y="52" width="88" height="28" rx="12" fill="#7D9178" stroke="#5F725B" strokeWidth="2" />
          <Rect x="44" y="42" width="72" height="18" rx="9" fill="#FAF5EE" stroke="#D1C2B0" strokeWidth="2" />
          {/* Yarn stitch lines */}
          <Path d="M48 66 H112" stroke="#FAF5EE" strokeWidth="2.5" strokeDasharray="5,5" strokeLinecap="round" opacity="0.7" />
          <Path d="M44 87 H116" stroke="#FAF5EE" strokeWidth="2.5" strokeDasharray="5,5" strokeLinecap="round" opacity="0.7" />
          <Path d="M40 110 H120" stroke="#C86D51" strokeWidth="2.5" strokeDasharray="5,5" strokeLinecap="round" opacity="0.55" />
        </G>
      );

    case 'keychain_bees':
      return (
        <G>
          {/* Rings */}
          <Circle cx="58" cy="48" r="9" fill="none" stroke="#B5893D" strokeWidth="3.5" />
          <Circle cx="102" cy="54" r="9" fill="none" stroke="#B5893D" strokeWidth="3.5" />
          {/* Left Bee */}
          <Ellipse cx="58" cy="88" rx="22" ry="17" fill="#E6B84C" stroke="#B5893D" strokeWidth="2" />
          <Path d="M52 72 V104" stroke="#3E2E24" strokeWidth="5.5" strokeLinecap="round" />
          <Path d="M64 73 V103" stroke="#3E2E24" strokeWidth="5.5" strokeLinecap="round" />
          <Ellipse cx="54" cy="68" rx="9" ry="12" transform="rotate(-25 54 68)" fill="#FFFFFF" opacity="0.9" stroke="#E0D6C8" strokeWidth="1.5" />
          <Circle cx="44" cy="86" r="2.2" fill="#2D211B" />
          {/* Right Bee */}
          <Ellipse cx="102" cy="96" rx="20" ry="15" fill="#E6A58B" stroke="#C27E65" strokeWidth="2" />
          <Path d="M97 82 V110" stroke="#3E2E24" strokeWidth="5" strokeLinecap="round" />
          <Path d="M108 83 V109" stroke="#3E2E24" strokeWidth="5" strokeLinecap="round" />
          <Ellipse cx="100" cy="77" rx="8" ry="11" transform="rotate(20 100 77)" fill="#FFFFFF" opacity="0.9" stroke="#E0D6C8" strokeWidth="1.5" />
          <Circle cx="114" cy="94" r="2.2" fill="#2D211B" />
        </G>
      );

    case 'wearable_cardigan':
      return (
        <G>
          {/* Sleeves */}
          <Path d="M44 48 L22 92 L40 100 L54 72 Z" fill="#E9DCC9" stroke="#C4B09B" strokeWidth="2" />
          <Path d="M116 48 L138 92 L120 100 L106 72 Z" fill="#E9DCC9" stroke="#C4B09B" strokeWidth="2" />
          {/* Body */}
          <Rect x="44" y="46" width="72" height="82" rx="10" fill="#F1E8DC" stroke="#C4B09B" strokeWidth="2" />
          {/* Center open seam */}
          <Line x1="80" y1="46" x2="80" y2="128" stroke="#A8543A" strokeWidth="3.5" />
          {/* Patchwork squares */}
          <Rect x="50" y="54" width="24" height="22" rx="4" fill={accent} opacity="0.88" />
          <Rect x="86" y="54" width="24" height="22" rx="4" fill="#6B8068" opacity="0.88" />
          <Rect x="50" y="82" width="24" height="22" rx="4" fill="#D4A14E" opacity="0.88" />
          <Rect x="86" y="82" width="24" height="22" rx="4" fill={accent} opacity="0.82" />
          {/* Buttons */}
          <Circle cx="76" cy="112" r="2.6" fill="#6E4735" />
          <Circle cx="76" cy="121" r="2.6" fill="#6E4735" />
        </G>
      );

    case 'plushie_dino':
      return (
        <G>
          {/* Tail */}
          <Path d="M52 108 Q30 112 36 128 Q52 128 66 120 Z" fill="#7D9577" stroke="#5E735A" strokeWidth="2" />
          {/* Spikes */}
          <Circle cx="72" cy="52" r="5" fill="#F1E8DC" />
          <Circle cx="61" cy="64" r="5" fill="#F1E8DC" />
          <Circle cx="54" cy="80" r="5" fill="#F1E8DC" />
          <Circle cx="50" cy="96" r="5" fill="#F1E8DC" />
          {/* Body */}
          <Ellipse cx="82" cy="108" rx="28" ry="26" fill="#7D9577" stroke="#5E735A" strokeWidth="2" />
          <Ellipse cx="88" cy="112" rx="14" ry="15" fill="#E9E4D8" />
          {/* Head */}
          <Ellipse cx="88" cy="68" rx="24" ry="19" fill="#8BA385" stroke="#5E735A" strokeWidth="2" />
          <Circle cx="98" cy="65" r="2.5" fill="#2D211B" />
          <Ellipse cx="96" cy="72" rx="4" ry="2.2" fill="#E6B1A8" opacity="0.8" />
          <Path d="M104 71 Q108 73 111 70" stroke="#2D211B" strokeWidth="1.8" fill="none" strokeLinecap="round" />
        </G>
      );

    case 'flower_tulip_stem':
    default:
      return (
        <G>
          {/* Stems */}
          <Path d="M58 68 Q68 104 78 134" stroke="#6B8068" strokeWidth="5" fill="none" strokeLinecap="round" />
          <Path d="M80 56 L80 134" stroke="#6B8068" strokeWidth="5" fill="none" strokeLinecap="round" />
          <Path d="M102 68 Q92 104 82 134" stroke="#6B8068" strokeWidth="5" fill="none" strokeLinecap="round" />
          {/* Leaves */}
          <Ellipse cx="62" cy="108" rx="6" ry="16" transform="rotate(-22 62 108)" fill="#7D9577" />
          <Ellipse cx="98" cy="108" rx="6" ry="16" transform="rotate(22 98 108)" fill="#7D9577" />
          {/* Tulip 1 */}
          <Path d="M46 58 Q46 78 58 78 Q70 78 70 58 L64 48 L58 55 L52 48 Z" fill="#E3A7A1" stroke="#C7827B" strokeWidth="1.8" />
          {/* Tulip 2 */}
          <Path d="M68 44 Q68 64 80 64 Q92 64 92 44 L86 34 L80 41 L74 34 Z" fill="#F0D493" stroke="#C9A85F" strokeWidth="1.8" />
          {/* Tulip 3 */}
          <Path d="M90 58 Q90 78 102 78 Q114 78 114 58 L108 48 L102 55 L96 48 Z" fill="#BFAAD4" stroke="#967FB0" strokeWidth="1.8" />
          {/* Jute tie */}
          <Rect x="68" y="114" width="24" height="6" rx="3" fill="#B68E68" />
        </G>
      );
  }
}

export function CuteTeddyHeroArt({ width = 128, height = 128 }) {
  return (
    <Svg width={width} height={height} viewBox="0 0 160 160">
      {/* Soft pastel glow halo behind teddy */}
      <Circle cx="84" cy="88" r="56" fill="#EBD7FA" opacity="0.22" />
      <Circle cx="62" cy="70" r="34" fill="#FCE5D2" opacity="0.16" />

      {/* Floating cute mini flowers */}
      {/* Top-left lilac daisy */}
      <G>
        {[0, 72, 144, 216, 288].map((deg) => {
          const rad = (deg * Math.PI) / 180;
          return (
            <Circle
              key={`d1-${deg}`}
              cx={30 + Math.cos(rad) * 8}
              cy={42 + Math.sin(rad) * 8}
              r="5.5"
              fill="#EADCF9"
            />
          );
        })}
        <Circle cx="30" cy="42" r="4.5" fill="#C9DA82" />
      </G>

      {/* Top-right blush flower */}
      <G>
        {[0, 72, 144, 216, 288].map((deg) => {
          const rad = (deg * Math.PI) / 180;
          return (
            <Circle
              key={`d2-${deg}`}
              cx={134 + Math.cos(rad) * 7}
              cy={48 + Math.sin(rad) * 7}
              r="4.8"
              fill="#FAD6DB"
            />
          );
        })}
        <Circle cx="134" cy="48" r="4" fill="#F2C86B" />
      </G>

      {/* Bottom-left tiny blossom */}
      <G>
        {[0, 90, 180, 270].map((deg) => {
          const rad = (deg * Math.PI) / 180;
          return (
            <Circle
              key={`d3-${deg}`}
              cx={34 + Math.cos(rad) * 5.5}
              cy={124 + Math.sin(rad) * 5.5}
              r="4"
              fill="#C9DA82"
              opacity="0.9"
            />
          );
        })}
        <Circle cx="34" cy="124" r="3" fill="#FFF8EE" />
      </G>

      {/* Tiny sparkle stars */}
      <Circle cx="52" cy="24" r="2.2" fill="#C9DA82" />
      <Circle cx="116" cy="24" r="2.5" fill="#E9CDF9" />
      <Circle cx="144" cy="108" r="2" fill="#FCE5D2" />

      {/* Teddy Ears */}
      <Circle cx="58" cy="48" r="14" fill="#DFC2A8" stroke="#C5A386" strokeWidth="2" />
      <Circle cx="58" cy="48" r="7.5" fill="#F2C4C4" />
      <Circle cx="106" cy="48" r="14" fill="#DFC2A8" stroke="#C5A386" strokeWidth="2" />
      <Circle cx="106" cy="48" r="7.5" fill="#F2C4C4" />

      {/* Teddy Body */}
      <Ellipse cx="82" cy="116" rx="31" ry="27" fill="#DFC2A8" stroke="#C5A386" strokeWidth="2" />
      {/* Belly patch */}
      <Ellipse cx="82" cy="119" rx="18" ry="16" fill="#F5E9DC" />

      {/* Cute crocheted bow / scarf */}
      <Path d="M62 96 Q82 104 102 96" stroke="#C9DA82" strokeWidth="6" strokeLinecap="round" fill="none" />
      <Ellipse cx="75" cy="101" rx="7" ry="4.5" transform="rotate(-15 75 101)" fill="#C9DA82" />
      <Ellipse cx="89" cy="101" rx="7" ry="4.5" transform="rotate(15 89 101)" fill="#C9DA82" />

      {/* Teddy Head */}
      <Ellipse cx="82" cy="74" rx="30" ry="26" fill="#E8CFB8" stroke="#C5A386" strokeWidth="2" />
      {/* Crochet stitch arc on forehead */}
      <Path d="M74 56 Q82 52 90 56" stroke="#C5A386" strokeWidth="1.5" strokeDasharray="3,3" fill="none" />

      {/* Snout */}
      <Ellipse cx="82" cy="81" rx="12" ry="9" fill="#F9F1E7" />
      {/* Eyes */}
      <Circle cx="70" cy="72" r="3.4" fill="#1C1A1E" />
      <Circle cx="71.2" cy="70.8" r="1.1" fill="#FFFFFF" />
      <Circle cx="94" cy="72" r="3.4" fill="#1C1A1E" />
      <Circle cx="95.2" cy="70.8" r="1.1" fill="#FFFFFF" />

      {/* Rosy blush cheeks */}
      <Ellipse cx="61" cy="79" rx="5.5" ry="3.2" fill="#F2AEAE" opacity="0.82" />
      <Ellipse cx="103" cy="79" rx="5.5" ry="3.2" fill="#F2AEAE" opacity="0.82" />

      {/* Cute nose & smile */}
      <Ellipse cx="82" cy="78" rx="3.8" ry="2.6" fill="#5A3F32" />
      <Path d="M77 83 Q82 88 87 83" stroke="#5A3F32" strokeWidth="2" fill="none" strokeLinecap="round" />

      {/* Paws */}
      <Ellipse cx="58" cy="116" rx="10" ry="12" transform="rotate(20 58 116)" fill="#E8CFB8" stroke="#C5A386" strokeWidth="2" />
      <Ellipse cx="106" cy="116" rx="10" ry="12" transform="rotate(-20 106 116)" fill="#E8CFB8" stroke="#C5A386" strokeWidth="2" />

      {/* Tiny flower bouquet held by teddy */}
      <Line x1="100" y1="122" x2="112" y2="96" stroke="#6B997E" strokeWidth="3.5" strokeLinecap="round" />
      <Line x1="104" y1="124" x2="122" y2="104" stroke="#6B997E" strokeWidth="3" strokeLinecap="round" />
      <Circle cx="112" cy="94" r="6.5" fill="#F5A6B4" />
      <Circle cx="112" cy="94" r="2.6" fill="#FFF8EE" />
      <Circle cx="122" cy="102" r="5.5" fill="#CFA6F7" />
      <Circle cx="122" cy="102" r="2.2" fill="#FFF8EE" />

      {/* Feet */}
      <Ellipse cx="68" cy="141" rx="10" ry="7" fill="#DFC2A8" stroke="#C5A386" strokeWidth="2" />
      <Ellipse cx="96" cy="141" rx="10" ry="7" fill="#DFC2A8" stroke="#C5A386" strokeWidth="2" />
      <Circle cx="68" cy="141" r="3.6" fill="#F2C4C4" />
      <Circle cx="96" cy="141" r="3.6" fill="#F2C4C4" />
    </Svg>
  );
}

export function HeroCrochetArt({ width = 140, height = 140 }) {
  return (
    <Svg width={width} height={height} viewBox="0 0 160 160">
      {/* Soft yarn ball */}
      <Circle cx="76" cy="96" r="42" fill="#E9D5C4" stroke="#C9AE97" strokeWidth="2.5" />
      <Path d="M42 82 Q76 106 112 76" stroke="#C86D51" strokeWidth="4" fill="none" strokeLinecap="round" />
      <Path d="M38 98 Q78 122 118 92" stroke="#C86D51" strokeWidth="3.5" fill="none" strokeLinecap="round" />
      <Path d="M52 64 Q76 88 102 126" stroke="#FAF5EE" strokeWidth="3" fill="none" strokeLinecap="round" />
      <Path d="M108 116 Q130 132 146 118" stroke="#C86D51" strokeWidth="3.5" fill="none" strokeLinecap="round" />
      {/* Mini sage yarn ball */}
      <Circle cx="118" cy="112" r="22" fill="#7D9577" stroke="#5E735A" strokeWidth="2" />
      <Path d="M100 106 Q118 118 136 104" stroke="#E7EFE5" strokeWidth="2.5" fill="none" strokeLinecap="round" />
      {/* Wooden crochet hook */}
      <Line x1="28" y1="138" x2="128" y2="30" stroke="#8C6244" strokeWidth="7" strokeLinecap="round" />
      <Path d="M128 30 C134 24, 140 28, 134 36" stroke="#8C6244" strokeWidth="5.5" fill="none" strokeLinecap="round" />
      {/* Cute crochet flower accent */}
      {[0, 72, 144, 216, 288].map((deg) => {
        const rad = (deg * Math.PI) / 180;
        return (
          <Circle
            key={deg}
            cx={48 + Math.cos(rad) * 10}
            cy={52 + Math.sin(rad) * 10}
            r="7"
            fill="#F6DFD8"
            stroke="#DFB3A7"
            strokeWidth="1.2"
          />
        );
      })}
      <Circle cx="48" cy="52" r="6" fill="#E0B14B" />
    </Svg>
  );
}

export default function CrochetArt({
  imageKey,
  imageUrl,
  tintColor,
  style,
  borderRadius = 18,
  size = '100%',
}) {
  const palette = PALETTES[imageKey] || PALETTES.bag_granny_tote;

  if (imageUrl) {
    return (
      <View style={[styles.wrap, { borderRadius, backgroundColor: palette.bg }, style]}>
        <Image source={{ uri: imageUrl }} style={[styles.img, { borderRadius }]} resizeMode="cover" />
      </View>
    );
  }

  return (
    <View style={[styles.wrap, { borderRadius, backgroundColor: palette.bg }, style]}>
      <Svg width={size} height={size} viewBox="0 0 160 160">
        <Circle cx="80" cy="84" r="56" fill={palette.blob} opacity="0.65" />
        <StitchTexture />
        {renderArtwork(imageKey, tintColor)}
      </Svg>
    </View>
  );
}

const styles = StyleSheet.create({
  wrap: {
    overflow: 'hidden',
    alignItems: 'center',
    justifyContent: 'center',
  },
  img: {
    width: '100%',
    height: '100%',
  },
});
